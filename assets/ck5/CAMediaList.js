/* ----------------------------------------------------------------------
 * assets/ck5/CAMediaList.js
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

export class CAMediaList extends Plugin {
	get requires() {
		return [ Dialog ];
	}
	
    init() {
        const editor = this.editor;
        let data = {};
        
        editor.ui.componentFactory.add('camedialist', locale => {
			const button = new ButtonView(locale);
	
			button.set( {
				label: 'Insert site page media',
				icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><!--!Font Awesome Free v7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2026 Fonticons, Inc.--><path d="M192 128C192 92.7 220.7 64 256 64L576 64C611.3 64 640 92.7 640 128L640 352C640 387.3 611.3 416 576 416L256 416C220.7 416 192 387.3 192 352L192 128zM320 160C320 142.3 305.7 128 288 128C270.3 128 256 142.3 256 160C256 177.7 270.3 192 288 192C305.7 192 320 177.7 320 160zM476.5 171.5C472.1 164.4 464.4 160 456 160C447.6 160 439.9 164.4 435.5 171.5L381.5 259.8L363.6 234.2C359.1 227.8 351.8 224 343.9 224C336 224 328.7 227.8 324.2 234.2L268.2 314.2C263.1 321.5 262.4 331.1 266.6 339C270.8 346.9 279.1 352 288 352L544 352C552.7 352 560.7 347.3 564.9 339.7C569.1 332.1 569 322.9 564.4 315.4L476.4 171.4zM144 192L144 352C144 413.9 194.1 464 256 464L448 464L448 480C448 515.3 419.3 544 384 544L64 544C28.7 544 0 515.3 0 480L0 256C0 220.7 28.7 192 64 192L144 192zM52 260L52 284C52 292.8 59.2 300 68 300L92 300C100.8 300 108 292.8 108 284L108 260C108 251.2 100.8 244 92 244L68 244C59.2 244 52 251.2 52 260zM68 340C59.2 340 52 347.2 52 356L52 380C52 388.8 59.2 396 68 396L92 396C100.8 396 108 388.8 108 380L108 356C108 347.2 100.8 340 92 340L68 340zM68 436C59.2 436 52 443.2 52 452L52 476C52 484.8 59.2 492 68 492L92 492C100.8 492 108 484.8 108 476L108 452C108 443.2 100.8 436 92 436L68 436z"/></svg>',
				tooltip: true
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
				
				const dataUrl = editor.config.get('CAMediaList.contentUrl');
				const textView = new View( locale );

				const menuDropdown = createDropdown( locale );
				menuDropdown.buttonView.set( {
					label: 'Media',
					withText: true,
				} );
				const versionDropdown = createDropdown( locale );
				versionDropdown.buttonView.set( {
					label: 'Version',
					withText: true
				} );
				
				this.menuDropdown = menuDropdown;
				this.versionDropdown = versionDropdown;
				
				const mediaList = new Collection();
				const versionList = new Collection();
				let init = true;
				if(dataUrl) {
					jQuery.ajax(dataUrl).done(function(resp) {
						if(resp) {
							let versionsSet = false;
							data = resp;
							
							if(Object.keys(data).length > 0) {
								for(let x in data) {
									mediaList.add( {
										type: 'button',
										model: new ViewModel( {
											label: data[x].title,
											id: x,
											withText: true
										} )
									} );
									if(!versionsSet) {
										for(let v in data[x].versions) {
											versionList.add( {
												type: 'button',
												model: new ViewModel( {
													label: data[x].versions[v],
													id: data[x].versions[v],
													withText: true
												} )
											} );	
											if(init) {
												menuDropdown.buttonView.label = data[x].title;
												menuDropdown.buttonView.id = x;
												versionDropdown.buttonView.id =  versionDropdown.buttonView.label = data[x].versions[v];
												init = false;
											}
										}
									}
								}
							} else {
								mediaList.add( {
									type: 'button',
									model: new ViewModel( {
										label: 'No media available',
										id: 0,
										withText: true
									} )
								} );
								versionList.add( {
									type: 'button',
									model: new ViewModel( {
										label: 'No versions available',
										id: '',
										withText: true
									} )
								} );
							}
							addListToDropdown(menuDropdown, mediaList );
							addListToDropdown(versionDropdown, versionList);
						}
					});
				} else {
					mediaList.add( {
						type: 'button',
						model: new ViewModel( {
							label: 'No media available',
							id: 0,
							withText: true
						} )
					} );
					versionList.add( {
						type: 'button',
						model: new ViewModel( {
							label: 'No versions available',
							id: '',
							withText: true
						} )
					} );
					addListToDropdown(menuDropdown, mediaList );
					addListToDropdown(versionDropdown, versionList);
				}
				
				
				menuDropdown.on( 'execute', (e) => {
					const { id, label } = e.source;
					this.menuDropdown.buttonView.id = id;
					this.menuDropdown.buttonView.label = label;  // this line updates the label
				} );
				
				versionDropdown.on( 'execute', (e) => {
					const { id, label } = e.source;
					this.versionDropdown.buttonView.id = id;
					this.versionDropdown.buttonView.label = label;  // this line updates the label
				});

				textView.setTemplate( {
					tag: 'p',
					attributes: {
						style: {
							padding: 'var(--ck-spacing-large)',
							whiteSpace: 'initial',
							width: '100%',
							maxWidth: '600px'
						},
						tabindex: -1
					},
					children: [
						'Media:', menuDropdown,
						'Version:', versionDropdown
					]
				} );
				
				button.isOn = true;

				// Tell the plugin to display a modal with the title, content, and one action button.
				dialog.show( {
					isModal: true,
					title: 'Insert media',
					content: textView,
					actionButtons: [
						{
							label: 'Add',
							class: 'ck-button-ca-save',
							withText: true,
							onExecute: function(d) { 
								editor.model.change( writer => {
									const selectedID = menuDropdown.buttonView.id;
									const tagName = (editor.config.get('CAMediaList.insertMediaRefs') == true) ? 'mediaRef' : 'media';
									const version = versionDropdown.buttonView.id ?? data[selectedID].versions[0];
									const c = "[" + tagName + " idno='" + data[selectedID].idno + "' version='" + version + "']^file " + data[selectedID].title + "[/" + tagName + "]";
									editor.model.insertContent( writer.createText(c));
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
