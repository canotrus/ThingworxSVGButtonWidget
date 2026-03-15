TW.IDE.Widgets.SVGButton = function () {
    this.widgetIconUrl = function () {
        return "'../Common/extensions/SVGButton/ui/SVGButton/default_widget_icon.ide.png'";
    };
    var thisWidget = this;
    this.widgetProperties = function () {
        return {
            'name': 'SVGButton',
            'description': '',
            'category': ['Common'],
            'defaultBindingTargetProperty': 'Text',
            'supportsAutoResize': true,
            'properties': {
                'CustomClass': {
                    'description': TW.IDE.I18NController.translate('tw.label-ide.properties.custom-class.description'),
                    'baseType': 'STRING',
                    'isLocalizable': false,
                    'isBindingSource': true,
                    'isBindingTarget': true,
                    'isVisible': false
                },
                'Clicked': {
                    'isBindingSource': true,
                    'isBindingTarget': false,
                    'baseType': 'EVENT',
                    'description': 'Triggered when button is clicked'
                },
                'Enabled': {
                    'isBindingTarget': true,
                    'baseType': 'BOOLEAN',
                    'defaultValue': true,
                    'description': 'Enable or disable the button'
                },
                'TabSequence': {
                    'isBindingTarget': true,
                    'baseType': 'NUMBER',
                    'description': 'Tab sequence index'
                },
                'SVGContent': {
                    'isBindingTarget': true,
                    'baseType': 'STRING',
                    'defaultValue': '',
                    'isLocalizable': false,
                    'description': 'SVG content to render in normal state. If empty, widget appears empty.'
                },
                'SVGContent_Active': {
                    'isBindingTarget': true,
                    'baseType': 'STRING',
                    'defaultValue': '',
                    'isLocalizable': false,
                    'description': 'SVG content to render when button is in active state.'
                },
                'ActiveIdentifierText': {
                    'isBindingTarget': false,
                    'baseType': 'STRING',
                    'defaultValue': '',
                    'isLocalizable': false,
                    'description': 'Identifier text that defines the active state value. Set this as a mashup property.'
                },
                'ControlIdentifierText': {
                    'isBindingTarget': true,
                    'isBindingSource': false,
                    'baseType': 'STRING',
                    'defaultValue': '',
                    'isLocalizable': false,
                    'isVisible': true,
                    'description': 'Identifier text input that controls the active state. When this matches ActiveIdentifierText, button becomes active.'
                },
                'margin-left': {
                    'baseType': 'NUMBER',
                    'defaultValue': 0,
                    'isBindingTarget': true,
                    'description': 'Left margin in pixels'
                },
                'margin-right': {
                    'baseType': 'NUMBER',
                    'defaultValue': 0,
                    'isBindingTarget': true,
                    'description': 'Right margin in pixels'
                }
            }
        }
    };

    this.widgetEvents = function () {
        return {
            'Clicked': { 'warnIfNotBound': true }
        };
    };

    this.widgetServices = function () {
        return {
            'TriggerClickEvent': { 'description': 'This service triggers the click event of widget.' },
        };
    };

    this.afterSetProperty = function (name, value) {
        var result = true;
        switch (name) {
            case 'Enabled':
            case 'TabSequence':
            case 'SVGContent':
            case 'SVGContent_Active':
            case 'ActiveIdentifierText':
            case 'ControlIdentifierText':
            case 'margin-left':
            case 'margin-right':
                result = true;
                break;
        }
        return result;
    };
    this.renderHtml = function () {
        var enabledState = thisWidget.getProperty('Enabled');
        var tabIndex = thisWidget.getProperty('TabSequence') || 0;
        var disabledClass = enabledState ? '' : ' disabled';
        var cursorStyle = enabledState ? 'cursor: pointer;' : 'cursor: not-allowed;';
        var marginLeft = thisWidget.getProperty('margin-left') || 0;
        var marginRight = thisWidget.getProperty('margin-right') || 0;
        var marginStyle = 'margin-left: ' + marginLeft + 'px; margin-right: ' + marginRight + 'px;';

        // Determine which SVG content to use based on active state
        var svgContent = thisWidget.getProperty('SVGContent') || '';
        var svgContentActive = thisWidget.getProperty('SVGContent_Active') || '';
        var activeIdentifier = thisWidget.getProperty('ActiveIdentifierText') || '';
        var controlIdentifier = thisWidget.getProperty('ControlIdentifierText') || '';

        var isActive = (activeIdentifier !== '' && controlIdentifier !== '' && activeIdentifier === controlIdentifier);
        var selectedSVGContent = isActive ? svgContentActive : svgContent;

        return '<div class="widget-content widget-SVGButton' + disabledClass + '" tabindex="' + tabIndex + '" style="' + cursorStyle + marginStyle + '">' +
            selectedSVGContent +
            '</div>';
    };
    this.afterRender = function () {
        // No additional processing needed for SVG content rendering
    }
};