/* ----------------------------------------------------------------------
 * assets/ck5/CAItemLink.js
 * ----------------------------------------------------------------------
 * CollectiveAccess
 * Open-source collections management software
 * ----------------------------------------------------------------------
 *
 * Software by Whirl-i-Gig (http://www.whirl-i-gig.com)
 * Copyright 2025 Whirl-i-Gig
 *
 * For more information visit http://www.CollectiveAccess.org
 *
 * This program is free software; you may redistribute it and/or modify it under
 * the terms of the provided license as published by Whirl-i-Gig
 *
 * CollectiveAccess is distributed in the hope that it will be useful, but
 * WITHOUT ANY WARRANTIES whatsoever, including any implied warranty of 
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  
 *
 * This source code is free and modifiable under the terms of 
 * GNU General Public License. (http://www.gnu.org/copyleft/gpl.html). See
 * the "license.txt" file for details, or visit the CollectiveAccess web site at
 * http://www.CollectiveAccess.org
 *
 * ----------------------------------------------------------------------
 */
 
// @TODO: needs localization
import { 
	Plugin, Dialog, Collection, ViewModel,
	View, ButtonView, LabeledFieldView, ListView, SearchTextView, 
	addListToDropdown, createDropdown, createLabeledInputText
} from 'ckeditor5';


export class CAItemLink extends Plugin {
	get requires() {
		return [ Dialog ];
	}
	
    init() {
        const editor = this.editor;
        let data = {};
        
        editor.ui.componentFactory.add('CAItemLink', locale => {
			const button = new ButtonView(locale);
	
			button.set( {
				label: 'Insert link to record',
				icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M64 183.4C44.9 172.4 32 151.7 32 128C32 92.7 60.7 64 96 64C119.7 64 140.4 76.9 151.4 96L488.5 96C499.6 76.9 520.2 64 543.9 64C579.2 64 607.9 92.7 607.9 128C607.9 151.7 595 172.4 575.9 183.4L575.9 456.5C595 467.6 607.9 488.2 607.9 511.9C607.9 547.2 579.2 575.9 543.9 575.9C520.2 575.9 499.5 563 488.5 543.9L151.4 543.9C140.3 563 119.7 575.9 96 575.9C60.7 575.9 32 547.2 32 511.9C32 488.2 44.9 467.5 64 456.5L64 183.4zM512 183.4C502.3 177.8 494.2 169.7 488.6 160L151.4 160C145.8 169.7 137.7 177.8 128 183.4L128 456.5C137.7 462.1 145.8 470.2 151.4 479.9L488.5 479.9C494.1 470.2 502.2 462.1 511.9 456.5L511.9 183.4zM176 240C176 222.3 190.3 208 208 208L320 208C337.7 208 352 222.3 352 240L352 304C352 321.7 337.7 336 320 336L208 336C190.3 336 176 321.7 176 304L176 240zM288 384L320 384C364.2 384 400 348.2 400 304L432 304C449.7 304 464 318.3 464 336L464 400C464 417.7 449.7 432 432 432L320 432C302.3 432 288 417.7 288 400L288 384z"/></svg>',
				tooltip: true,
			} );
	
			// Callback executed once the toolbar icon is clicked.
			button.on( 'execute', () => {
				const dialog = this.editor.plugins.get('Dialog');

				// If the button is turned on, hide the modal.
				if ( button.isOn ) {
					dialog.hide();
					button.isOn = false;
					return;
				}
				
				button.isOn = true;
				
				const textView = new View( locale );

				const menuDropdown = createDropdown( locale );
				menuDropdown.buttonView.set( {
					label: 'Media',
					withText: true
				} );
				const linkTypeDropdown = createDropdown( locale );
				linkTypeDropdown.buttonView.set( {
					label: 'object',
					withText: true
				} );
				linkTypeDropdown.buttonView.id = 'ca_objects';
				
				this.linkTypeDropdown = linkTypeDropdown;
				
				const linkTypeList = new Collection();
				
				const lookupUrls = editor.config.get('CAItemLink.lookupUrls');
				for(let x in lookupUrls) {
					linkTypeList.add( {
						type: 'button',
						model: new ViewModel( {
							label: lookupUrls[x].singular,
							id: x,
							withText: true
						} )
					} );
					
				}
				addListToDropdown(linkTypeDropdown, linkTypeList);
				
				const textInput = new LabeledFieldView(locale, createLabeledInputText );
				textInput.set( {label: 'Search', value: ''});
				textInput.render();
				
				
				linkTypeDropdown.on( 'execute', (e) => {
					const {id, label} = e.source;
					this.linkTypeDropdown.buttonView.id = id;
					this.linkTypeDropdown.buttonView.label = label;  // this line updates the label
					jQuery(textInput.fieldView.element).autocomplete('option', 'source', lookupUrls[id].url + "?noInline=1&quickadd=0");
				} );

				textView.setTemplate( {
					tag: 'div',
					attributes: {
						style: {
							padding: 'var(--ck-spacing-large)',
							whiteSpace: 'initial',
							width: '100%',
							maxWidth: '900px'
						},
						tabindex: -1
					},
					children: [
						'Link to:', linkTypeDropdown,
						textInput
					]
				} );
				
				
				jQuery(textInput.fieldView.element).autocomplete({
					delay: 800, html: true,
					source: lookupUrls['ca_objects'].url + "?noInline=1&quickadd=0",
					select: function( event, ui ) {
						jQuery(textInput.fieldView.element).val(jQuery.trim(ui.item.label.replace(/<\/?[^>]+>/gi, '')));
						let { idno, label } = ui.item;
						if(idno) {
							jQuery(textInput.fieldView.element).data('selectedIdno', idno);
							jQuery(textInput.fieldView.element).data('selectedItem', label);
						}
						event.preventDefault();
					},
					messages: {
						noResults: '',
						results: function() {}
					}
				}).on('click', null, {}, function() { 
					this.select();
				});
				
				button.isOn = true;

				// Tell the plugin to display a modal with the title, content, and one action button.
				dialog.show( {
					isModal: true,
					title: 'Insert item link',
					content: textView,
					actionButtons: [
						{
							label: 'Add',
							class: 'ck-button-ca-save',
							withText: true,
							onExecute: function(d) { 
								editor.model.change( writer => {
									const selectedIdno = jQuery(textInput.fieldView.element).data('selectedIdno');
									if(selectedIdno) { 
										const selectedItem = jQuery(textInput.fieldView.element).data('selectedItem');
										
										var div = document.createElement("div");
										div.innerHTML = selectedItem;
										var selectedItemText = div.textContent || div.innerText || "";
										
										const tagName = linkTypeDropdown.buttonView.label;
										const c = "[" + tagName + " idno='" + selectedIdno + "']" + selectedItemText + "[/" + tagName + "]";
										editor.model.insertContent( writer.createText(c));
									}
								} );
							
								dialog.hide();	
							}
						}, {
							label: 'Cancel',
							class: 'ck-button-ca-cancel',
							withText: true,
							onExecute: (d) => dialog.hide()
						}
					],
					onShow() { 
						jQuery('body').css('overflow', 'hidden');
						button.isOn = false; 
					},
					onHide() { 
						jQuery('body').css('overflow', 'auto');
						button.isOn = false; 
					}
				} );

			} );
			return button;
		});
    }
}
