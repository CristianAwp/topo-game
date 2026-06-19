export class Inventory {
    constructor() {
        this.activeItem = null;
        this.buttons = {
            'nail': document.getElementById('item-nail'),
            'prism': document.getElementById('item-prism'),
            'station': document.getElementById('item-station'),
            'theodolite': document.getElementById('item-theodolite'),
            'level': document.getElementById('item-level'),
            'rod': document.getElementById('item-rod'),
            'usb': document.getElementById('item-usb')
        };

        this.setupListeners();
    }

    setupListeners() {
        for (const [key, btn] of Object.entries(this.buttons)) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent locking pointer
                this.selectItem(key);
            });
        }
        
        // Keyboard shortcuts 1-5
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case '1': this.selectItem('nail'); break;
                case '2': this.selectItem('prism'); break;
                case '3': this.selectItem('station'); break;
                case '4': this.selectItem('theodolite'); break;
                case '5': this.selectItem('level'); break;
                case '6': this.selectItem('rod'); break;
                case '7': this.selectItem('usb'); break;
            }
        });
    }

    selectItem(itemKey) {
        if (this.activeItem === itemKey) {
            // Deselect
            this.activeItem = null;
            this.buttons[itemKey].classList.remove('active');
            return;
        }

        // Deselect all
        for (const btn of Object.values(this.buttons)) {
            btn.classList.remove('active');
        }

        this.activeItem = itemKey;
        this.buttons[itemKey].classList.add('active');
        console.log(`Equipped: ${itemKey}`);
    }

    getActiveItem() {
        return this.activeItem;
    }
}
