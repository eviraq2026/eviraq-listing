// Public listing page data access. Only approved public listing fields are fetched.
const backend = 'https://abrhvrkjgiuhbffmqjcz.supabase.co';
const publicKey = 'sb_publishable_7zaTR5wXbB_yuoZ0B-cXAw_xg3QefBt';
const play = 'https://play.google.com/store/apps/details?id=com.ev.iraq.app';
const listingPage = typeof process !== 'undefined' && process.env ? (process.env.EXPO_PUBLIC_LISTING_PAGE || '') : '';
function mapUrl(value) {
  if (!value) return '';
  return /^https?:\/\//i.test(value) ? value : 'https://maps.google.com/?q=' + encodeURIComponent(value);
}
function summary(row, lang='ar') {
  const d = row.station_data || row.details || row;
  const tr=(ar,ku,en)=>lang==='ku'?ku:lang==='en'?en:ar;
  const title = row.title || d.title || d.name || [row.brand, row.model].filter(Boolean).join(' ') || 'EV IRAQ';
  const values=[];
  const add=(label,value)=>{
    if (value === null || value === undefined || value === '') return;
    if (typeof value === 'object') return;
    values.push(label + ': ' + String(value));
  };
  add(tr('السنة','ساڵ','Year'),row.year);
  const price=row.price ?? d.price ?? d.pricePerKwh;
  if (price != null && price !== '') {
    const priceLabel=(d.pricePerKwh || d.price_per_kwh) ? tr('السعر لكل كيلوواط ساعة','نرخ بۆ هەر کیلۆوات کاتژمێر','Price per kWh') : tr('السعر','نرخ','Price');
    add(priceLabel,[price,row.currency || d.currency].filter(Boolean).join(' '));
  }
  const mileage=row.mileage_km ?? row.mileage;
  if (mileage != null && mileage !== '' && Number(mileage)!==0) add(tr('الممشى','ڕێپێوان','Mileage'),String(mileage)+(lang==='en'?' km':' كم'));
  add(tr('البطارية','پاتری','Battery'),d.batteryCapacity ? d.batteryCapacity+' kWh' : d.battery_capacity ? d.battery_capacity+' kWh' : '');
  add(tr('المدى','مەودا','Range'),d.rangeKm ? d.rangeKm+' km' : d.totalRange ? d.totalRange+' km' : '');
  add(tr('المحافظة / المدينة','پارێزگا / شار','Governorate / city'),d.city || d.province || d.governorate);
  add(tr('القدرة','هێز','Power'),d.power ? d.power+' kW' : '');
  add(tr('الموصلات','کۆنێکتەر','Connectors'),Array.isArray(d.connectors)?d.connectors.join(', '):d.connectors);
  add(tr('نوع الشحن','جۆری شەحن','Charging type'),d.type);
  add(tr('الخدمات','خزمەتگوزارییەکان','Services'),d.services);
  add(tr('التفاصيل','وردەکاری','Details'),d.description || d.notes || d.details);
  const phone=d.sellerWhatsApp || d.seller_whatsapp || d.whatsapp || d.phone || row.seller_whatsapp || row.whatsapp || row.phone || '';
  const image=d.image || d.image_url || row.image || row.image_url || row.image_url1 || '';
  return {title, info:values.join('\n'), map: mapUrl(d.location || d.map), phone, image};
}
async function lookup(query) {
  const q = new URLSearchParams(query);
  const kind = q.get('kind');
  if ((kind === 'workshop' || kind === 'snapshot')) return {title:q.get('title'), info:q.get('info'), map:mapUrl(q.get('map')), phone:q.get('phone'), image:q.get('image')};
  const tables = {ad:'car_ads', station:'stations', vip:'vip_ads'};
  const id = q.get('id') || '';
  if (!Object.prototype.hasOwnProperty.call(tables,kind) || !/^[a-zA-Z0-9-]{1,80}$/.test(id)) throw Error('Invalid listing');
  const params = new URLSearchParams({id:'eq.'+id,status:'eq.approved',select:'*'});
  if (kind === 'vip') params.set('is_active','eq.true');
  const headers = {apikey:publicKey,Authorization:'Bearer '+publicKey};
  const response = await fetch(backend+'/rest/v1/'+tables[kind]+'?'+params,{headers});
  if (!response.ok) throw Error('Unavailable');
  const [row] = await response.json();
  if (!row) throw Error('Unavailable');
  const item = summary(row,q.get('lang') || 'ar');
  if (kind === 'vip') item.image=row.image_url1 || row.image_url || '';
  const photoPath = kind==='vip' && row.image_bucket==='car-images' ? row.image_path : row.image_paths?.[0];
  if (!item.image && photoPath) {
    try {
      const path = photoPath.split('/').map(encodeURIComponent).join('/');
      const signed = await fetch(backend+'/storage/v1/object/sign/car-images/'+path,{
        method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:3600})
      });
      const data = signed.ok && await signed.json();
      if (data?.signedURL) item.image = backend+'/storage/v1'+data.signedURL;
    } catch {}
  }
  return item;
}
const listingModel = {lookup,summary,play,listingPage};
if (typeof module !== 'undefined') module.exports = listingModel;
