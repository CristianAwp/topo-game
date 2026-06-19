import fs from 'fs';

let content = fs.readFileSync('interactable.js', 'utf8');

let deleteLogic = `
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyR' || e.code === 'Delete' || e.code === 'Backspace') {
                if (document.pointerLockElement !== document.body) return;

                this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
                const intersects = this.raycaster.intersectObjects(this.scene.children, true);
                
                if (intersects.length > 0) {
                    let obj = null;
                    for (let i = 0; i < intersects.length; i++) {
                        if (intersects[i].distance > 5) break;
                        
                        let current = intersects[i].object;
                        while(current && current.type !== 'Scene') {
                            if (current.userData && current.userData.isInteractable) {
                                obj = current;
                                break;
                            }
                            current = current.parent;
                        }
                        if (obj) break;
                    }

                    if (obj) {
                        this.scene.remove(obj);
                        const index = this.items.indexOf(obj);
                        if (index > -1) {
                            this.items.splice(index, 1);
                        }
                        console.log("Removed item", obj.userData.type);
                    }
                }
            }
        });
`;

content = content.replace(
    /setupInteractionListener\(levelingMinigame, lensSystem\) {/,
    `setupInteractionListener(levelingMinigame, lensSystem) {\n` + deleteLogic
);

fs.writeFileSync('interactable.js', content);
