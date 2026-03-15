# SVGButton Widget Documentation

This document provides a comprehensive technical overview, code structure analysis, and usage guide for the `SVGButton` widget in the ThingWorx environment.

---

## 1. General Description and Purpose

`SVGButton` is a lightweight, interactive widget designed to render vector-based (SVG) buttons in ThingWorx mashups. Unlike standard image buttons, it is capable of dynamically switching between two distinct SVG states (Normal and Active) based on state-matching logic. 

**Core Capabilities:**
- Renders raw SVG markup directly into the DOM, ensuring infinite scaling without pixelation.
- Built-in "Radio Button" group logic using Identifier matching.
- Full keyboard accessibility (supports `Tab` navigation, `Enter`, and `Spacebar` interactions).
- Provides a custom ThingWorx Event (`Clicked`) and respects standard `Enabled`/`Disabled` states with appropriate cursor styling.

---

## 2. Comprehensive Properties Guide

The widget exposes several properties to control its visuals, state-matching logic, and layout constraints.

### A. Visual Content Properties
| Property Name | Data Type | Binding | Default | Description |
|:---|:---|:---|:---|:---|
| **SVGContent** | STRING | Target | `""` | **Required.** The raw SVG markup rendered when the button is in its default (inactive) state. |
| **SVGContent_Active** | STRING | Target | `""` | The raw SVG markup rendered when the button successfully enters the "Active" state. |
| **CustomClass** | STRING | Target / Source | `""` | Hidden property in Composer, but bindable. Used to inject raw CSS classes programmatically. |

### B. State Management (Radio Logic)
| Property Name | Data Type | Binding | Default | Description |
|:---|:---|:---|:---|:---|
| **ActiveIdentifierText** | STRING | N/A (Static) | `""` | The unique "ID" assigned to this specific button (e.g., `"HomeButton"` or `"Tab1"`). |
| **ControlIdentifierText** | STRING | Target | `""` | The master control string. When `ControlIdentifierText` exactly equals `ActiveIdentifierText`, the button switches to `SVGContent_Active`. |

### C. Interaction & Layout
| Property Name | Data Type | Binding | Default | Description |
|:---|:---|:---|:---|:---|
| **Enabled** | BOOLEAN | Target | `true` | When `false`, the button receives a `.disabled` CSS class, gets `cursor: not-allowed`, loses its tab index, and ignores clicks/keydowns. |
| **TabSequence** | NUMBER | Target | `0` | Determines the sequential order of the button when the user navigates the mashup using the `Tab` key. |
| **margin-left** / **margin-right** | NUMBER | Target | `0` | Injects inline CSS to control horizontal spacing (px). |

---

## 3. Events & Services

### Events
| Event Name | Binding | Description |
|:---|:---|:---|
| **Clicked** | Source | Fired when the user clicks the SVG area, or triggers it via `Enter`/`Spacebar` while the element is focused. It only fires if `Enabled` is `true`. |

### Services
| Service Name | Binding | Description |
|:---|:---|:---|
| **TriggerClickEvent**| Target | A callable service that programmatically simulates a physical click on the widget, firing the `Clicked` event. Ignored if `Enabled` is `false`. |

---

## 4. Deep Dive: Code Analysis & Architecture

### A. The "Active State" Evaluation Engine
The standout feature of `SVGButton` is how it delegates active state styling without requiring complex rules engines in the mashup. This logic runs symmetrically in both `SVGButton.ide.js` and `SVGButton.runtime.js`.

```javascript
// From SVGButton.runtime.js -> getActiveSVGContent()
this.getActiveSVGContent = function () {
    var svgContent = thisWidget.getProperty('SVGContent') || '';
    var svgContentActive = thisWidget.getProperty('SVGContent_Active') || '';
    var activeIdentifier = thisWidget.getProperty('ActiveIdentifierText') || '';
    var controlIdentifier = thisWidget.getProperty('ControlIdentifierText') || '';

    // The core boolean evaluation
    var isActive = (activeIdentifier !== '' && 
                    controlIdentifier !== '' && 
                    activeIdentifier === controlIdentifier);
                    
    return isActive ? svgContentActive : svgContent;
};
```
By binding multiple buttons to the same `ControlIdentifierText` variable, you instantly create a synchronized Radio Button group where only one button can ever be active at a time.

### B. Total DOM Re-rendering (`updateProperty`)
When properties change, `SVGButton` uses a complete inner HTML replacement strategy rather than piecemeal DOM manipulation. 

```javascript
this.updateProperty = function (updatePropertyInfo) {
    if (updatePropertyInfo.TargetProperty === 'SVGContent' || 
        updatePropertyInfo.TargetProperty === 'ActiveIdentifierText' ||
        updatePropertyInfo.TargetProperty === 'ControlIdentifierText') {
        
        thisWidget.setProperty(updatePropertyInfo.TargetProperty, updatePropertyInfo.SinglePropertyValue);
        
        // RegExp stripping strategy
        thisWidget.jqElement.html(
            thisWidget.renderHtml().replace(/^<div[^>]*>|<\/div>$/g, '')
        );
        thisWidget.afterRender();
    } // ...
}
```
*Note the RegExp trick (`/^<div[^>]*>|<\/div>$/g`):* Because `renderHtml()` wraps the output in a container `<div>` that ThingWorx *already* manages at the widget wrapper level, the regex strips the outermost div tag before injecting the HTML, preventing infinite nesting bugs.

### C. Keyboard Accessibility (A11y)
Unlike many custom container widgets, native focus and keyboard triggers are respected.

```javascript
// Native tab indexing
thisWidget.jqElement.attr('tabindex', thisWidget.getProperty('TabSequence') || 0);

// Keydown listener for accessibility
thisWidget.jqElement.on('keydown.svgbutton', function (event) {
    // 13 = Enter, 32 = Spacebar
    if (thisWidget.getProperty('Enabled') && (event.keyCode === 13 || event.keyCode === 32)) {
        event.preventDefault();
        event.stopPropagation();
        thisWidget.jqElement.triggerHandler('Clicked');
    }
});
```

---

## 5. Usage Scenarios & Step-by-Step Guides

### Scenario 1: Simple Action Button
You just want a high-resolution, clickable SVG icon (e.g., a "Save" icon).

1. Drag the `SVGButton` onto your mashup.
2. Paste your raw `<svg>...</svg>` markup into the `SVGContent` property.
3. Wire the button's `Clicked` event to the `Invoke` trigger of your Save ThingService.
4. *You do not need to configure any Identifier properties for a simple button.*

### Scenario 2: Synchronized Left-Menu Navigation (Radio Logic)
You are building a sidebar with 4 menu items: "Dashboard", "Reports", "Users", and "Settings". The active page must be highlighted dynamically.

1. **Setup Session Token:** Create a string parameter on your Mashup (or use a Session parameter) named `CurrentView` and default it to `"Dashboard"`.
2. **Add Widgets:** Place four `SVGButton` widgets in your sidebar.
3. **Configure Visuals:** For each widget, paste a dimmed, grayish SVG into `SVGContent`. Paste a brightly colored, glowing SVG into `SVGContent_Active`.
4. **Configure the IDs (`ActiveIdentifierText`):**
   - Button 1 -> `"Dashboard"`
   - Button 2 -> `"Reports"`
   - Button 3 -> `"Users"`
   - Button 4 -> `"Settings"`
5. **Bind the Control:** Drag your `CurrentView` property and bind it to the **`ControlIdentifierText`** property of **ALL 4** buttons.
6. **Interaction:** On the `Clicked` event of Button 2, configure it to update the `CurrentView` parameter to `"Reports"`. 
   
*Result:* As soon as Button 2 is clicked, `CurrentView` evaluates to `"Reports"`. Button 1 evaluates `"Dashboard" === "Reports"` (False, shows dimmed SVG). Button 2 evaluates `"Reports" === "Reports"` (True, shows bright SVG).

---

## 6. Customization: How to Modify the Source Code

### 6.1 Adding a Tooltip Override Property
Currently, ThingWorx handles Tooltips organically via a hidden bound field. If you want explicit DOM-level control over the `title` attribute:

**Step 1:** Add the property to `SVGButton.ide.js`:
```javascript
'ExplicitTitle': {
    'baseType': 'STRING',
    'isBindingTarget': true,
    'description': 'HTML Title tooltip attribute'
}
```
**Step 2:** Add to `updateProperty` switch in `runtime.js`, and patch `renderHtml()`:
```javascript
// Inside renderHtml():
var title = thisWidget.getProperty('ExplicitTitle') || '';
return '<div class="widget-content widget-SVGButton" title="' + title + '" ...
```

### 6.2 Preventing SVG Overflows
If users paste massive SVGs with fixed dimensions (e.g., `<svg width="800" height="800">`), it will break your layout. Fix this universally by editing `SVGButton.ide.css` and `SVGButton.runtime.css`:

```css
.widget-SVGButton svg {
    max-width: 100% !important;
    max-height: 100% !important;
    width: 100%;
    height: 100%;
    /* Prevents the SVG from pushing its container open */
    display: block; 
}
```

---

## 7. Common Issues and Troubleshooting

| Issue | Likely Cause | Solution |
|:---|:---|:---|
| **Button clicks don't work or feel dead** | SVG elements intercepting the mouse event. | Add `pointer-events: none;` to the path styles within your SVG markup, ensuring the wrapper `<div>` catches the click. |
| **Button won't switch to Active SVG** | Typo in Identifiers. | The `ActiveIdentifierText` and `ControlIdentifierText` are strictly case-sensitive exact string matches. `"Tab1 "` will not match `"Tab1"`. |
| **Pasting SVG code breaks the Composer** | Malformed SVG containing unescaped quotes or `<script>` tags. | Always strip `<script>` tags, XML headers (`<?xml...?>`), and use standard HTML-safe quotation marks before pasting into the property window. |
| **Service TriggerClickEvent fails** | Button is disabled. | The runtime explicit checks `if(thisWidget.getProperty('Enabled'))` before firing. Enable it first. |

---

## 8. Quick Reference Architecture

```
┌──────────────────────────────────────────────┐
│        SVGButton Widget Architecture         │
│──────────────────────────────────────────────│
│  State properties: SVGContent,               │
│                    SVGContent_Active         │
│  Evaluation:       ActiveID === ControlID    │
│  Outputs:          Clicked (Event)           │
│  Inputs:           TriggerClickEvent         │
│──────────────────────────────────────────────│
│  DOM Mechanics:                              │
│  - Total HTML swap via jQuery .html() with   │
│    RegExp wrapping deduplication.            │
│  - Custom .unbind() / .bind() cleanup on     │
│    destroy to prevent memory leaks.          │
│  - Built-in a11y keystroke listeners intercept│
│    Spacebar & Enter keys.                    │
└──────────────────────────────────────────────┘
```
