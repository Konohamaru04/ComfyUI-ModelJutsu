import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

app.registerExtension({
  name: "ModelJutsu.OllamaKey",
  getCustomWidgets() {
    return {
      MODELJUTSU_OLLAMA_KEY(node, name) {
        const field = document.createElement("input");
        field.type = "password";
        field.placeholder = "Ollama API key (not saved)";
        field.setAttribute("aria-label", "Ollama API key");
        field.autocomplete = "off";
        field.className = "comfy-multiline-input";
        field.style.boxSizing = "border-box";
        const widget = node.addDOMWidget(name, "MODELJUTSU_OLLAMA_KEY", field, {
          socketless: true,
          getValue: () => "",
          setValue: () => {},
          getMinHeight: () => 32,
          getMaxHeight: () => 32,
        });
        // Keep secrets out of saved graphs, API exports and generated media metadata.
        widget.serialize = false;
        widget.serializeValue = async () => {
          if (!node.widgets.find(w => w.name === "prompt_maker")?.value) return "";
          const key = field.value.trim();
          if (!key) return "";
          const response = await api.fetchApi("/modeljutsu/ollama/key", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key }),
          });
          if (!response.ok) throw new Error("Could not submit the Ollama API key to ComfyUI.");
          return (await response.json()).ticket;
        };
        return { widget };
      },
    };
  },
});
