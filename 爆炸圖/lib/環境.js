export async function 抓(u) {
  const 塊 = []; let 有 = 0, 全 = 1, 型 = '';
  while (有 < 全) {
    const r = await fetch(`${u}?from=${有}`); if (!r.ok) throw new Error(`${u} ${r.status}`);
    const b = await r.arrayBuffer(); if (!b.byteLength) throw new Error(`${u} 是空的`);
    塊.push(b); 有 += b.byteLength; 全 = +(r.headers.get('X-Total') ?? 有); 型 = r.headers.get('Content-Type');
  }
  return new Blob(塊, { type: 型 });
}
