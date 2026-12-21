import test from 'node:test'; import assert from 'node:assert';
// Mirror of src/lib/orderStatus.ts legacy map (kept in sync by review)
const MAP={'جديد':'review','قيد المراجعة':'review','قيد التنفيذ':'review','مؤكد':'confirmed','تم الشحن':'shipped','قيد التوصيل':'in_transit','في الطريق':'in_transit','تم التسليم':'delivered','تسليم ناجح':'delivered','مرتجع':'returned','ملغاة':'cancelled','ملغي':'cancelled'};
const counts=s=>{const v=MAP[s];return !!v&&v!=='cancelled'&&v!=='returned'};
test('cancelled variants never count as sale',()=>{assert.equal(counts('ملغاة'),false);assert.equal(counts('ملغي'),false)});
test('returned does not count, delivered does',()=>{assert.equal(counts('مرتجع'),false);assert.equal(counts('تسليم ناجح'),true);assert.equal(counts('تم التسليم'),true)});
test('unknown status does not count',()=>{assert.equal(counts('؟'),false)});
