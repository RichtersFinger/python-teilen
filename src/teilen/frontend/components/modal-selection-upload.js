import BaseModal from "./modal-base.js";

import "./button.js";
import "./progress-bar.js";
import { BodySingleton } from "../singletons.js";

const idDialog = "dialog";
const idBtnClose = "close-button";
const idProgress = "progress";
const idInfo = "info";
const idError = "error";

class UploadModal extends BaseModal {
  static css = css`
    .info {
      color: var(--gray-50);
    }
    .error {
      color: red;
    }
  `;

  constructor() {
    super();

    this.shadowRoot.innerHTML = html`
      <dialog id="${idDialog}" class="modal">
        <div class="modal-content">
          <h2 class="modal-title">Upload</h2>
          <hr class="modal-separator" />
          <div class="modal-body">
            <span id="${idInfo}" class="info"></span>
            <teilen-progress-bar id="${idProgress}"></teilen-progress-bar>
            <span id="${idError}" class="error" style="display: none"></span>
          </div>
          <div class="modal-footer">
            <teilen-button id="${idBtnClose}">Close</teilen-button>
          </div>
        </div>
      </dialog>
    `;

    this._files = [];
    this._completed = false;
    this._abortController = new AbortController();

    this.shadowRoot.getElementById(idBtnClose).addEventListener("click", () => {
      if (
        this._completed ||
        confirm("Are you sure you want to close this dialog?")
      )
        this.close();
    });
  }

  set files(value) {
    this._files = value;
  }

  open() {
    if (this._files.length === 0) return;
    this.shadowRoot.getElementById(idDialog).showModal();
  }

  close() {
    this._abortController?.abort();
    this.shadowRoot.getElementById(idDialog).close();
    this.remove();
  }

  async startUpload(destination) {
    const infoElement = this.shadowRoot.getElementById(idInfo);
    const errorElement = this.shadowRoot.getElementById(idError);
    const progressElement = this.shadowRoot.getElementById(idProgress);

    for (let index = 0; index < this._files.length; index++) {
      if (this._abortController.signal.aborted) {
        errorElement.textContent = "Aborted.";
        errorElement.style.display = "";
        this._completed = true;
        return;
      }

      const file = this._files[index];
      const response = await fetch("/api/v1/upload", {
        method: "POST",
        signal: this._abortController.signal,
        headers: {
          "Content-Type": file.type || "application/octet-stream",
          "X-Teilen-Upload-Destination": encodeURIComponent(
            [...destination, file.name].join("/"),
          ),
        },
        body: file,
      });

      if (!response.ok) {
        const text = await response.text();
        switch (response.status) {
          case 413:
            errorElement.textContent = `An error occurred while uploading file '${file.name}': File is too large.`;
            break;
          default:
            errorElement.textContent = `An error occurred while uploading file '${file.name}': ${text}`;
        }
        errorElement.style.display = "";
        this._completed = true;
        throw new Error(
          `Upload of file '${file.name}' failed (${response.status}): ${text}`,
        );
      }

      progressElement.progress = Math.ceil(
        ((index + 1) / (this._files.length ?? 1)) * 100,
      );
      infoElement.textContent = `Uploading files (${index + 1}/${this._files.length}) ...`;
      BodySingleton.body.updateBody();
    }
    this._completed = true;
    progressElement.progress = 100;
    infoElement.textContent = `Upload completed.`;
  }
}

export default UploadModal;

customElements.define("teilen-selection-upload-modal", UploadModal);
