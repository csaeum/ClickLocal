#!/usr/bin/env bash
# This file is part of SuluProjekt_Schaufenster.
#
# (c) Christian Säum <Christian.Saeum@Web-SEO-Consulting.eu> - Web-SEO-Consulting.eu
#
# This source file is subject to the GNU Affero General Public License v3
# that is bundled with this source code in the file LICENSE.

# Deployment per SSH auf einen Shared-Hosting-Webspace (All-Inkl), siehe docs/deployment.md.
#
#   ./deploy.sh build            Build in einem eigenen Worktree (Docker: composer, node)
#   ./deploy.sh upload [--go]    rsync auf den Webspace, ohne --go nur Trockenlauf
#   ./deploy.sh remote [--go]    Befehle auf dem Server, ohne --go werden sie nur angezeigt
#
# Konfiguration in .env.deploy.local (steht nicht im Repo, Vorlage: .env.deploy.dist):
#   SSH_ALIAS, REMOTE_PATH, REF (Standard origin/main), BUILD_DIR (Standard ../<ordnername>-build)
#
# Es werden weder Datenbank-Migrationen noch ein Erstinstallations-Schritt ausgeführt, ohne dass
# "remote --go" ausdrücklich gegeben wird. Die Erstinstallation läuft von Hand (docs/deployment.md, Abschnitt 6).

set -euo pipefail

cd "$(dirname "$0")"

CONFIG="${DEPLOY_CONFIG:-.env.deploy.local}"
if [ ! -f "$CONFIG" ]; then
    echo "Konfiguration $CONFIG fehlt. Vorlage: cp .env.deploy.dist .env.deploy.local und ausfüllen." >&2
    exit 1
fi
# shellcheck disable=SC1090
. "$CONFIG"

: "${SSH_ALIAS:?SSH_ALIAS fehlt in $CONFIG}"
: "${REMOTE_PATH:?REMOTE_PATH fehlt in $CONFIG}"
REF="${REF:-origin/main}"
BUILD_DIR="${BUILD_DIR:-../$(basename "$PWD")-build}"
PHP="${PHP:-php84}"

command="${1:-}"
go="no"
[ "${2:-}" = "--go" ] && go="yes"

build() {
    git fetch origin --quiet
    if [ -d "$BUILD_DIR" ]; then
        git -C "$BUILD_DIR" checkout --detach --quiet "$REF"
    else
        git worktree add --detach "$BUILD_DIR" "$REF"
    fi
    echo "Build von $(git -C "$BUILD_DIR" rev-parse --short HEAD) in $BUILD_DIR"

    docker run --rm --user "$(id -u):$(id -g)" -e COMPOSER_HOME=/tmp/composer \
        -v "$PWD/$BUILD_DIR:/app" -w /app composer:2 \
        install --no-dev --no-scripts --no-progress --prefer-dist \
        --optimize-autoloader --classmap-authoritative --ignore-platform-reqs

    docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -e npm_config_cache=/tmp/npm \
        -v "$PWD/$BUILD_DIR:/app" -w /app node:24-alpine \
        sh -c 'npm ci && npm run build && cd assets/admin && npm ci && npm run build'
}

upload() {
    [ -d "$BUILD_DIR/vendor" ] || { echo "Kein Build in $BUILD_DIR. Erst ./deploy.sh build." >&2; exit 1; }
    flags=(-az -e ssh)
    if [ "$go" != "yes" ]; then
        flags+=(--dry-run --itemize-changes)
        echo "Trockenlauf (ohne --go wird nichts übertragen)."
    fi
    # Bewusst ohne --delete: public/bundles/ entsteht erst auf dem Server (assets:install).
    rsync "${flags[@]}" \
        --exclude .git --exclude /var/ --exclude /public/uploads/ --exclude /public/bundles/ \
        --exclude /.env.local --exclude /config/jwt/ --exclude node_modules/ \
        --exclude /.ddev/ --exclude /.idea/ --exclude /tests/ --exclude /.forgejo/ --exclude /.github/ \
        --exclude /docker/ --exclude /Dockerfile --exclude /.dockerignore \
        --exclude '/docker-compose*.yml' --exclude /.env.docker.dist \
        --exclude /.env.deploy.local --exclude /deploy.sh \
        "$BUILD_DIR/" "$SSH_ALIAS:$REMOTE_PATH/"
}

remote() {
    # Migrationen laufen hier mit, weil sie laut docs/deployment.md zu jedem Deployment gehören.
    steps=(
        "$PHP bin/adminconsole doctrine:migrations:migrate --no-interaction"
        "$PHP bin/adminconsole assets:install public"
        "$PHP bin/adminconsole cache:clear"
        "$PHP bin/websiteconsole cache:clear"
        "$PHP bin/websiteconsole fos:httpcache:clear"
    )
    script="cd '$REMOTE_PATH' && set -e"
    for step in "${steps[@]}"; do
        script="$script && echo '== $step' && $step"
    done
    if [ "$go" != "yes" ]; then
        echo "Auf $SSH_ALIAS würde laufen (ohne --go nur Anzeige):"
        printf '  %s\n' "${steps[@]}"
        exit 0
    fi
    ssh "$SSH_ALIAS" "$script"
}

case "$command" in
    build) build ;;
    upload) upload ;;
    remote) remote ;;
    *)
        echo "Aufruf: ./deploy.sh build | upload [--go] | remote [--go]" >&2
        exit 2
        ;;
esac
