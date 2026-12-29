// Les cellules commençant par = + - @ sont neutralisées (formules de tableur)
const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s)&&!/^-\d+(,\d+)?$/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
export function toCsv(ops,accounts){
  const name=id=>accounts.find(a=>a.id===id)?.nom||'';
  const rows=[['Date','Type','Montant','Compte','Vers','Catégorie','Libellé'],...[...ops].sort((a,b)=>a.date.localeCompare(b.date)).map(o=>[o.date,o.type,(o.montant/100).toFixed(2).replace('.',','),name(o.compte),name(o.vers),o.categorie,o.libelle])];
  return '\uFEFF'+rows.map(r=>r.map(cell).join(';')).join('\r\n');
}
