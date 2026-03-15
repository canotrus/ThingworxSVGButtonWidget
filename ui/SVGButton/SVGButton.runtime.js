(function () {
    TW.Runtime.Widgets.SVGButton = function () {
        var thisWidget = this;

        this.runtimeProperties = function () {
            return {
                'supportsTooltip': true,
                'needsDataLoadingAndError': true,
                'propertyAttributes': {
                    'ToolTipField': {
                        'isLocalizable': true
                    },
                    'SVGContent': {
                        'isLocalizable': false
                    },
                    'SVGContent_Active': {
                        'isLocalizable': false
                    },
                    'ActiveIdentifierText': {
                        'isLocalizable': false
                    },
                    'ControlIdentifierText': {
                        'isLocalizable': false
                    },
                    'margin-left': {
                        'isLocalizable': false
                    },
                    'margin-right': {
                        'isLocalizable': false
                    }
                },
                'borderWidth': 1
            };
        };

        // Helper function to determine which SVG content to use based on active state
        this.getActiveSVGContent = function () {
            var svgContent = thisWidget.getProperty('SVGContent') || '';
            var svgContentActive = thisWidget.getProperty('SVGContent_Active') || '';
            var activeIdentifier = thisWidget.getProperty('ActiveIdentifierText') || '';
            var controlIdentifier = thisWidget.getProperty('ControlIdentifierText') || '';

            var isActive = (activeIdentifier !== '' && controlIdentifier !== '' && activeIdentifier === controlIdentifier);
            return isActive ? svgContentActive : svgContent;
        };

        this.renderHtml = function () {
            var enabledState = thisWidget.getProperty('Enabled');
            var tabIndex = thisWidget.getProperty('TabSequence') || 0;
            var disabledClass = enabledState ? '' : ' disabled';
            var cursorStyle = enabledState ? 'cursor: pointer;' : 'cursor: not-allowed;';
            var marginLeft = thisWidget.getProperty('margin-left') || 0;
            var marginRight = thisWidget.getProperty('margin-right') || 0;
            var marginStyle = 'margin-left: ' + marginLeft + 'px; margin-right: ' + marginRight + 'px;';

            var selectedSVGContent = thisWidget.getActiveSVGContent();

            return '<div class="widget-content widget-SVGButton' + disabledClass + '" tabindex="' + tabIndex + '" style="' + cursorStyle + marginStyle + '">' +
                selectedSVGContent +
                '</div>';
        };

        this.renderStyles = function () {

        };
        this.afterRender = function () {
            thisWidget.setupButtonEvents();
        }

        this.updateProperty = function (updatePropertyInfo) {
            if (updatePropertyInfo.TargetProperty === 'SVGContent' ||
                updatePropertyInfo.TargetProperty === 'SVGContent_Active') {
                thisWidget.setProperty(updatePropertyInfo.TargetProperty, updatePropertyInfo.SinglePropertyValue);
                // Force re-render when SVG content changes
                thisWidget.jqElement.html(thisWidget.renderHtml().replace(/^<div[^>]*>|<\/div>$/g, ''));
                thisWidget.afterRender();
            } else if (updatePropertyInfo.TargetProperty === 'ActiveIdentifierText' ||
                updatePropertyInfo.TargetProperty === 'ControlIdentifierText') {
                thisWidget.setProperty(updatePropertyInfo.TargetProperty, updatePropertyInfo.SinglePropertyValue);
                // Re-render when identifier changes
                thisWidget.jqElement.html(thisWidget.renderHtml().replace(/^<div[^>]*>|<\/div>$/g, ''));
                thisWidget.afterRender();
            } else if (updatePropertyInfo.TargetProperty === 'Enabled') {
                thisWidget.setProperty('Enabled', updatePropertyInfo.SinglePropertyValue);
                thisWidget.updateEnabledState();
            } else if (updatePropertyInfo.TargetProperty === 'margin-left' || updatePropertyInfo.TargetProperty === 'margin-right') {
                thisWidget.setProperty(updatePropertyInfo.TargetProperty, updatePropertyInfo.SinglePropertyValue);
                // Force re-render when margin properties change
                thisWidget.jqElement.html(thisWidget.renderHtml().replace(/^<div[^>]*>|<\/div>$/g, ''));
                thisWidget.afterRender();
            }
        }

        this.setupButtonEvents = function () {
            thisWidget.jqElement.unbind('click');

            thisWidget.jqElement.bind('click', function (e) {
                if (thisWidget.getProperty('Enabled')) {
                    console.log('SVGButton Triggering Clicked event');
                    thisWidget.jqElement.triggerHandler('Clicked');
                }
                e.preventDefault();
            });

            thisWidget.jqElement.on('keydown.svgbutton', function (event) {
                if (thisWidget.getProperty('Enabled') && (event.keyCode === 13 || event.keyCode === 32)) {
                    event.preventDefault();
                    event.stopPropagation();
                    thisWidget.jqElement.triggerHandler('Clicked');
                }
            });
        }

        this.updateEnabledState = function () {
            var enabledState = thisWidget.getProperty('Enabled');
            if (enabledState) {
                thisWidget.jqElement.removeClass('disabled');
                thisWidget.jqElement.css('cursor', 'pointer');
                thisWidget.jqElement.attr('tabindex', thisWidget.getProperty('TabSequence') || 0);
            } else {
                thisWidget.jqElement.addClass('disabled');
                thisWidget.jqElement.css('cursor', 'not-allowed');
                thisWidget.jqElement.removeAttr('tabindex');
            }
        }

        this.serviceInvoked = function (serviceInvokedInfo) {
            try {
                console.log("serviceInvokedInfo", serviceInvokedInfo);
                if (serviceInvokedInfo == "TriggerClickEvent") {
                    if (thisWidget.getProperty('Enabled')) {
                        thisWidget.jqElement.trigger('click');
                    }
                }
            } catch (err) {
                console.error(err);
            }
        }

        this.beforeDestroy = function () {
            try {
                thisWidget.jqElement.unbind();
            } catch (err) {
                TW.log.error('Error in TW.Runtime.Widgets.SVGButton.beforeDestroy', err);
            }
        };
    }
}());