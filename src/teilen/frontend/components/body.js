import Base from "./base.js";
import { formatTooltip } from "../lib.js";

import "./location-indicator.js";
import "./selection-download.js";
import "./selection-upload.js";
import "./spinner.js";
import "./item.js";

import { Session } from "../data/session.js";
import { ItemsActions } from "../data/items.js";
import { LocationStore, LocationSubscriptions } from "../data/location.js";
import { BodySingleton, ToolbarSingleton } from "../singletons.js";
import { configuration } from "../data/configuration.js";

const idInnerBottom = "inner-bottom";

class Body extends Base {
  static css = css`
    :host {
      display: flex;
      flex: 1;
      min-height: 0;
    }
    .outer {
      width: 100%;
      flex: 1;
      min-height: 0;
      padding: var(--size-3);
      background-color: var(--gray-0);
      border-radius: var(--size-3);
      display: flex;
      flex-direction: column;
      gap: var(--size-4);
      align-items: start;
      justify-content: start;
      box-sizing: border-box;
    }
    .inner-top {
      width: 100%;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
    }
    .inner-bottom {
      width: 100%;
      flex: 1;
      min-height: 0;
      padding: var(--size-1);
      overflow-y: auto;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(var(--size-24), 1fr));
      grid-auto-rows: max-content;
      gap: var(--size-3);
    }
  `;

  constructor() {
    super();

    this.shadowRoot.innerHTML = html`
      <div class="outer">
        <div class="inner-top">
          <teilen-location-indicator></teilen-location-indicator>
          <div style="display: flex; flex-direction: row; gap: var(--size-2);">
            ${configuration.allowUpload
              ? "<teilen-selection-upload></teilen-selection-upload>"
              : ""}
            <teilen-selection-download></teilen-selection-download>
          </div>
        </div>
        <div id="${idInnerBottom}" class="inner-bottom">
          <teilen-spinner></teilen-spinner>
        </div>
      </div>
    `;

    this.shadowRoot
      .getElementById(idInnerBottom)
      .addEventListener("click", (e) => {
        if (!e.ctrlKey) ItemsActions.clearSelection();
      });

    this.items = undefined;
  }

  onLocationChange = () => {
    this.updateBody();
  };

  async updateBody() {
    const location = LocationStore.location.join("/");
    try {
      const response = await fetch(
        "/api/v1/items?" +
          new URLSearchParams({ path: encodeURIComponent(location) }),
      );
      if (!response.ok) {
        alert(`Failed to look up location '${location}'`);
        this.items = [];
      } else {
        this.items = (await response.json()).data.items;
      }
    } catch (e) {
      alert(`Failed to look up location '${location}'`);
      console.error(e);
      this.items = [];
    }

    this.renderItems();
  }

  renderItems() {
    const innerElement = this.shadowRoot.getElementById(idInnerBottom);

    let getItemOrderProperty;
    if (ToolbarSingleton.order.value.startsWith("size")) {
      getItemOrderProperty = (item) => item.size;
    } else if (ToolbarSingleton.order.value.startsWith("date")) {
      getItemOrderProperty = (item) => item.mtime;
    } else {
      getItemOrderProperty = (item) => item.name.toLowerCase();
    }
    const itemOrderFactor = ToolbarSingleton.order.value.endsWith("asc")
      ? 1
      : -1;

    const children = this.items
      .filter((item) =>
        item.name.toLowerCase().includes(ToolbarSingleton.search.value.trim()),
      )
      .sort((a, b) => {
        if (a.kind !== b.kind) return a.kind > b.kind ? 1 : -1;

        const aProp = getItemOrderProperty(a);
        const bProp = getItemOrderProperty(b);

        if (aProp === undefined && bProp === undefined)
          return a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1;

        return aProp === bProp
          ? 0
          : aProp > bProp
            ? itemOrderFactor
            : -itemOrderFactor;
      })
      .map((item) => {
        let _element;
        _element = document.createElement("teilen-item");
        _element.id = item.name;
        _element.kind = item.kind;
        _element.title = formatTooltip(item);
        if (!_element) return undefined;

        return _element;
      })
      .filter(Boolean);

    innerElement.replaceChildren(...children);
  }

  connectedCallback() {
    if (Session.loggedIn) this.updateBody();

    LocationSubscriptions.subscribe(this.onLocationChange);
    BodySingleton.body = this;
  }

  disconnectedCallback() {
    LocationSubscriptions.unsubscribe(this.onLocationChange);
    BodySingleton.body = undefined;
  }
}

export default Body;

customElements.define("teilen-body", Body);
