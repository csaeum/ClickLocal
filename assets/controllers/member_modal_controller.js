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
 * Opens the contact form of a member in a modal (native <dialog>).
 *
 * The form is sent as a normal request and the page loads again. So the dialog opens by itself when the page
 * comes back after sending (?send=...) or with errors in the form, and when the address ends in #nachricht.
 * The buttons carry data-action="member-modal#open" (they sit anywhere on the page, so the action is set
 * on them, the controller element is the wrapper around the dialog).
 */
export default class extends Controller {
    static targets = ['dialog'];

    connect() {
        const sent = new URLSearchParams(window.location.search).has('send');
        const hasErrors = null !== this.dialogTarget.querySelector('[aria-invalid="true"], [role="alert"], .is-invalid');
        if (sent || hasErrors || '#nachricht' === window.location.hash) {
            this.open();
        }
    }

    open(event) {
        event?.preventDefault();
        if (!this.dialogTarget.open) {
            this.dialogTarget.showModal();
        }
    }

    close() {
        this.dialogTarget.close();
    }

    // A click on the dark backdrop closes the dialog, a click inside does not
    backdrop(event) {
        if (event.target === this.dialogTarget) {
            this.close();
        }
    }
}
