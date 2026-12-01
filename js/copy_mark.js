/* 樣板／範例按鈕：點過就不再閃（只存在這台裝置） */
(function(){document.querySelectorAll('.exlink[data-slot]').forEach(function(a){var k='lk:'+a.href;try{if(localStorage.getItem(k))a.classList.add('seen')}catch(e){}a.addEventListener('click',function(){a.classList.add('seen');try{localStorage.setItem(k,'1')}catch(e){}})});
document.addEventListener('error',function(e){var v=e.target;if(v&&v.tagName==='VIDEO'&&!v.dataset.re){v.dataset.re=1;v.load()}},true)})();
