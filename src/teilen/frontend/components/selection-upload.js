import { LocationStore } from "../data/location.js";
import Base from "./base.js";

import "./button.js";
import "./icon-upload.js";
import "./modal-selection-upload.js";

const idButton = "button";
const idInput = "input";

class SelectionUpload extends Base {
  static css = css`
    :host {
      display: flex;
      flex-direction: row;
      gap: var(--size-2);
      align-items: center;
    }

    input[type="file"] {
      display: none;
    }
  `;

  constructor() {
    super();

    this.shadowRoot.innerHTML = html`
      <teilen-button id="${idButton}">
        <teilen-upload-icon slot="icon" size="5"></teilen-upload-icon>
      </teilen-button>
      <input id="${idInput}" type="file" multiple />
    `;

    const button = this.shadowRoot.getElementById(idButton);
    const input = this.shadowRoot.getElementById(idInput);

    button.addEventListener("click", () => {
      input.click();
    });

    input.addEventListener("change", () => {
      const files = Array.from(input.files ?? []);
      input.value = "";
      if (!files.length) return;

      const modal = document.createElement("teilen-selection-upload-modal");
      modal.files = files;
      this.shadowRoot.appendChild(modal);
      modal.open();
      modal.startUpload([...LocationStore.location]);
    });
  }
}

export default SelectionUpload;

customElements.define("teilen-selection-upload", SelectionUpload);
