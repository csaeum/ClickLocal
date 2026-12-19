/*
 * This file is part of SuluProjekt_Schaufenster.
 *
 * (c) Christian Säum <Christian.Saeum@Web-SEO-Consulting.eu> - Web-SEO-Consulting.eu
 *
 * This source file is subject to the GNU Affero General Public License v3
 * that is bundled with this source code in the file LICENSE.
 */

import { Controller } from '@hotwired/stimulus';

/*
 * "Jetzt geöffnet" on a member page.
 *
 * The page is cached by the server (up to a week), so the status can not be computed there. It is worked out
 * in the browser from the opening hours of the member, in the time zone of the shop (Europe/Berlin).
 * The hours are free text per weekday ("06:30 – 18:00", "08:00-12:00 und 14:00-18:00", "Ruhetag"). Only
 * times like HH:MM-HH:MM are understood. If nothing can be read for today, the element stays hidden.
 *
 * Usage: <span data-controller="member-open-status" data-member-open-status-hours-value='{"d1":"06:30 – 18:00"}'
 *              data-member-open-status-variant-value="badge" hidden>
 *            <span data-member-open-status-target="label"></span>
 *        </span>
 *   variant "badge": "Jetzt geöffnet bis 18:00" or "Zurzeit geschlossen"
 *   variant "today": "Heute geöffnet 06:30 – 18:00" or "Heute geschlossen"
 * Keys of the hours are d1 (Monday) ... d7 (Sunday). A prefix, because a Twig array with plain numbers as keys turns into a list.
 */
export default class extends Controller {
    static values = { hours: Object, variant: { type: String, default: 'badge' }, zone: { type: String, default: 'Europe/Berlin' } };
    static targets = ['label', 'dot'];

    connect() {
        this.update();
        // The status ages while the page stays open
        this.timer = window.setInterval(() => this.update(), 60000);
    }

    disconnect() {
        window.clearInterval(this.timer);
    }

    update() {
        const now = this.now();
        const ranges = this.rangesOf(this.hoursValue['d' + now.weekday] ?? '');
        if (null === ranges) {
            this.element.hidden = true;

            return;
        }

        const minutes = now.hour * 60 + now.minute;
        const current = ranges.find((range) => minutes >= range.from && minutes < range.to);
        const open = undefined !== current;
        const label = this.hasLabelTarget ? this.labelTarget : this.element;

        if ('today' === this.variantValue) {
            label.textContent = 0 === ranges.length
                ? 'Heute geschlossen'
                : `Heute ${open ? 'geöffnet' : 'geschlossen'} ${ranges.map((r) => `${this.format(r.from)} – ${this.format(r.to)}`).join(', ')}`;
        } else {
            label.textContent = open ? `Jetzt geöffnet bis ${this.format(current.to)}` : 'Zurzeit geschlossen';
        }
        this.element.dataset.open = open ? 'true' : 'false';
        if (this.hasDotTarget) {
            this.dotTarget.classList.toggle('bg-green-600', open);
            this.dotTarget.classList.toggle('bg-gray-400', !open);
        }
        this.element.hidden = false;
    }

    // Weekday (1-7), hour and minute in the shop's time zone, not the one of the visitor
    now() {
        const parts = Object.fromEntries(
            new Intl.DateTimeFormat('en-GB', {
                timeZone: this.zoneValue, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
            }).formatToParts(new Date()).map((part) => [part.type, part.value]),
        );
        const weekdays = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

        return { weekday: weekdays[parts.weekday], hour: Number(parts.hour), minute: Number(parts.minute) };
    }

    // null: nothing readable ("auf Anfrage", empty). []: a closed day ("Ruhetag", "geschlossen"). Else the time ranges
    rangesOf(text) {
        const value = String(text).trim();
        if ('' === value) {
            return null;
        }
        const ranges = [...value.matchAll(/(\d{1,2})[:.](\d{2})\s*(?:–|—|-|bis)\s*(\d{1,2})[:.](\d{2})/g)]
            .map((m) => ({ from: Number(m[1]) * 60 + Number(m[2]), to: Number(m[3]) * 60 + Number(m[4]) }))
            .filter((range) => range.to > range.from);
        if (ranges.length > 0) {
            return ranges;
        }

        return /(ruhetag|geschlossen)/i.test(value) ? [] : null;
    }

    format(totalMinutes) {
        return `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
    }
}
