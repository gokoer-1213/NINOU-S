export function el(tag,props={},...children){
  const node=Object.assign(document.createElement(tag),props);
  node.append(...children);
  return node;
}
export const card=(title,...content)=>el('section',{className:'card'},el('h2',{textContent:title}),...content);
export const button=(label,onclick)=>el('button',{type:'button',textContent:label,onclick});
