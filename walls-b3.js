function save(){try{localStorage.setItem(KEY,JSON.stringify(cfg));}catch(e){}}
function val(id){var e=document.getElementById(id);return e?e.value:'';}
