/**
 * GET /api/roadview?lat=&lng= — 카카오 로드뷰 한 장짜리 HTML (앱의 웹뷰·웹의 iframe 에서 띄움).
 * 카카오 JavaScript 키는 카카오에 등록한 도메인(public-rental-app.expo.app)에서만 동작해요.
 * 그 위치에 로드뷰가 없으면 지도(핀 1개)를 대신 보여줘요.
 */
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const lat = Number(p.get('lat'));
  const lng = Number(p.get('lng'));
  const key = process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '';
  // 대한민국 범위 밖이거나 숫자가 아니면 거절
  if (!(lat > 32 && lat < 39.5 && lng > 124 && lng < 132) || !/^[0-9a-f]{32}$/i.test(key)) {
    return new Response('bad request', { status: 400 });
  }
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>html,body,#v{margin:0;height:100%;width:100%;background:#F2F2F1}#msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:13px sans-serif;color:#6B6B6B}</style>
</head><body><div id="v"></div><div id="msg">불러오는 중…</div>
<script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${key}&autoload=false"></script>
<script>
kakao.maps.load(function () {
  var pos = new kakao.maps.LatLng(${lat}, ${lng});
  var el = document.getElementById('v');
  var msg = document.getElementById('msg');
  new kakao.maps.RoadviewClient().getNearestPanoId(pos, 80, function (panoId) {
    msg.remove();
    if (panoId) {
      var rv = new kakao.maps.Roadview(el);
      rv.setPanoId(panoId, pos);
      kakao.maps.event.addListener(rv, 'init', function () {
        // 로드뷰 카메라가 단지 쪽을 보도록
        var proj = rv.getProjection();
        if (proj) {
          var vp = rv.getViewpoint();
          var c = rv.getPosition();
          var ang = Math.atan2(${lng} - c.getLng(), ${lat} - c.getLat()) * 180 / Math.PI;
          rv.setViewpoint({ pan: (ang + 360) % 360, tilt: vp.tilt, zoom: vp.zoom });
        }
      });
    } else {
      var map = new kakao.maps.Map(el, { center: pos, level: 3, draggable: false });
      new kakao.maps.Marker({ position: pos, map: map });
    }
  });
});
</script></body></html>`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=86400, s-maxage=86400' },
  });
}
