/* Explicit regional edition selection. No automatic location-based redirects. */
(() => {
  'use strict';
  const lang = document.documentElement.lang;
  document.querySelectorAll('[data-edition-return]').forEach(a => {
    const base = a.getAttribute('href');
    const sync = () => { a.href = base + window.location.hash; };
    sync(); window.addEventListener('hashchange', sync);
  });
  const language = document.querySelector('.edition-language');
  if (language) {
    document.addEventListener('click', e => { if (!language.contains(e.target)) language.open = false; });
    language.addEventListener('keydown', e => { if(e.key === 'Escape') { language.open=false; language.querySelector('summary').focus(); } });
  }
  if (lang === 'vi') {
    const phrases = new Map([
      ['展开菜单','Mở menu'],['收起菜单','Đóng menu'],['Open menu','Mở menu'],['Close menu','Đóng menu'],
      ['放大图片','Ảnh phóng to'],['图片预览','Xem ảnh'],['关闭图片预览','Đóng ảnh'],
      ['上一张图片','Ảnh trước'],['下一张图片','Ảnh tiếp theo'],['正在加载图片…','Đang tải ảnh…'],
      ['图片暂时无法加载，可以切换其他图片或关闭后重试。','Không tải được ảnh. Hãy chọn ảnh khác hoặc đóng và thử lại.']
    ]);
    const patch = node => {
      if(node.nodeType === Node.TEXT_NODE) {
        const value=phrases.get(node.textContent.trim());
        if(value && value!==node.textContent) node.textContent=value;
      } else if(node.nodeType === Node.ELEMENT_NODE) {
        for(const attr of ['aria-label','alt']) {const value=phrases.get(node.getAttribute(attr));if(value)node.setAttribute(attr,value);}
        node.childNodes.forEach(patch);
      }
    };
    patch(document.body);
    new MutationObserver(records => records.forEach(r => {
      if(r.type==='childList')r.addedNodes.forEach(patch);else patch(r.target);
    })).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','alt']});
    return;
  }
  const entries=document.querySelectorAll('[data-vietnam-entry]');
  if(!entries.length)return;
  const en=lang==='en';
  const dialog=document.createElement('dialog');
  dialog.className='edition-dialog';
  dialog.setAttribute('aria-labelledby','edition-title');
  dialog.setAttribute('aria-describedby','edition-description');
  dialog.innerHTML=`<button class="edition-close" aria-label="${en?'Close':'关闭'}">×</button>
    <p class="edition-eyebrow">GUWEI · VIỆT NAM</p>
    <h2 id="edition-title">${en?'Explore the Vietnam edition?':'前往固威越南专版？'}</h2>
    <p id="edition-description">${en?'Browse our navigation, products and projects in Vietnamese. You can return to the Chinese or English edition at any time.':'进入后，网站导航、产品介绍和项目案例将以越南语呈现。您可以随时切回中文或英文版本。'}</p>
    <p class="edition-native" lang="vi">Chào mừng bạn đến với phiên bản tiếng Việt.</p>
    <div class="edition-actions"><button class="edition-cancel">${en?'Stay on this page':'留在当前页面'}</button><a class="edition-confirm" lang="${en?'en':'zh-CN'}">${en?'Enter Vietnam edition':'进入越南专版'} <span aria-hidden="true">→</span></a></div>`;
  document.body.append(dialog);
  let origin=null;
  const close=()=>dialog.close();
  dialog.querySelector('.edition-close').addEventListener('click',close);
  dialog.querySelector('.edition-cancel').addEventListener('click',close);
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();
  });
  dialog.addEventListener('close',()=>{document.documentElement.classList.remove('edition-modal-open');const target=origin?.getClientRects().length?origin:document.querySelector('.menu-toggle,.menu_toggle');target?.focus({preventScroll:true});});
  entries.forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();origin=a;
    dialog.querySelector('.edition-confirm').href=a.getAttribute('href').split('#')[0]+window.location.hash;
    document.documentElement.classList.add('edition-modal-open');
    dialog.showModal();dialog.querySelector('.edition-cancel').focus();
  }));
})();
