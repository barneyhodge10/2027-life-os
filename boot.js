'use strict';
render();loadPhotos().then(()=>{render()});
save();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.();
