/* 0 DAY — static game data: world regions, network links, upgrade trees, malware types, headlines */
window.ZD = window.ZD || {};
(function (ZD) {
  'use strict';

  // ---------------------------------------------------------------------------
  // WORLD REGIONS
  // dev = connected devices (millions). sec = baseline security (0-1). dig = digital
  // connectivity. wealth = economy weight. mob = mobile-first share. hub = [lon, lat].
  // poly = list of rough [lon, lat] outlines (rendered as a dot-matrix, so rough is fine).
  // ---------------------------------------------------------------------------
  ZD.REGIONS = [
    { id: 'can', name: 'Canada', dev: 110, sec: 0.72, dig: 0.9, wealth: 0.85, mob: 0.3, hub: [-104, 56],
      poly: [
        [[-141,69],[-128,70],[-115,69],[-95,72],[-82,73],[-80,69],[-74,64],[-62,60],[-56,52],[-60,47],[-64,45],[-67,45],[-70,46],[-75,45],[-79,43.5],[-83,42],[-82.5,45.5],[-84.5,46.5],[-89,48],[-95,49],[-123,49],[-131,54],[-136,58.5],[-141,60]],
        [[-120,74.5],[-95,74],[-80,73.5],[-70,77],[-63,82],[-90,82.5],[-115,79],[-122,77]],
        [[-80,63.5],[-66,63],[-62,66.5],[-75,70],[-85,70]]
      ] },
    { id: 'usa', name: 'United States', dev: 1100, sec: 0.7, dig: 0.95, wealth: 0.95, mob: 0.3, hub: [-98, 39],
      poly: [
        [[-124.5,48.3],[-123,49],[-95,49],[-89,48],[-84.5,46.5],[-82.5,45.5],[-83,42],[-79,43.5],[-75,45],[-70,46],[-67,45],[-70,42],[-74,40.5],[-76,37.5],[-75.5,35],[-81,31.5],[-80,26],[-81.2,25.1],[-82.8,28.5],[-84.5,30],[-89,30.2],[-94,29.5],[-97.2,26],[-99.5,27.5],[-101.5,29.8],[-104,29.3],[-106.5,31.8],[-111,31.3],[-114.8,32.6],[-117.2,32.6],[-120.7,34.6],[-122.5,37.5],[-124.2,40.5]],
        [[-168,65.5],[-164,69],[-156,71.3],[-141,69.7],[-141,60],[-136,58.5],[-131,55],[-140,59.8],[-150,59.5],[-154,57.5],[-158,56.5],[-164,54.6],[-158,58.5],[-162,60],[-165,62.5]],
        [[-160.2,22],[-159.3,22.3],[-155.8,20.3],[-155,19.4],[-156,18.9]]
      ] },
    { id: 'mex', name: 'Mexico', dev: 160, sec: 0.35, dig: 0.65, wealth: 0.45, mob: 0.6, hub: [-102, 23.5],
      poly: [
        [[-117.2,32.6],[-114.8,32.6],[-111,31.3],[-106.5,31.8],[-104,29.3],[-101.5,29.8],[-99.5,27.5],[-97.2,26],[-97.6,22],[-96,19],[-94.5,18.2],[-91.5,18.5],[-90.3,21],[-87,21.5],[-87.6,18.5],[-89,17.8],[-92,14.6],[-94.5,16.1],[-97,15.8],[-101,17.2],[-105.5,20.5],[-105.5,22.5],[-108.5,25.6],[-112.2,29.5],[-113.2,31.2],[-114.6,30],[-112.5,27],[-110,23],[-111.6,25],[-114,28.5],[-115.8,30.5]]
      ] },
    { id: 'cam', name: 'Central America & Caribbean', dev: 110, sec: 0.25, dig: 0.5, wealth: 0.3, mob: 0.7, hub: [-84, 15],
      poly: [
        [[-92,14.6],[-89,17.8],[-88.2,15.8],[-84,15.9],[-83.3,12],[-83.6,10.6],[-81.5,9],[-79,9.6],[-77.4,8.6],[-78,7.4],[-80.4,7.3],[-83,8.3],[-85.7,10.8],[-87.6,12.9],[-90.5,13.8]],
        [[-85,21.8],[-82,23.1],[-77.5,21.8],[-74.2,20.2],[-77.7,19.8],[-80.5,21.6],[-84,21.6]],
        [[-74.5,19.8],[-72.8,19.9],[-69.5,19.6],[-68.4,18.5],[-71.5,17.8],[-74.4,18.3]],
        [[-78.4,18.4],[-76.2,18.3],[-76.8,17.8]],
        [[-67.3,18.5],[-65.6,18.4],[-65.8,18],[-67.2,17.9]]
      ] },
    { id: 'and', name: 'Andean States', dev: 190, sec: 0.3, dig: 0.55, wealth: 0.35, mob: 0.7, hub: [-71, -4],
      poly: [
        [[-77.4,8.6],[-75.5,10.5],[-72,12.4],[-71.3,11],[-68,10.6],[-64,10.7],[-61.5,10.2],[-59.8,8.4],[-57.2,6],[-54,5.8],[-51.6,4.2],[-54,2.2],[-57,1.9],[-60,1.2],[-64,4],[-67.8,1.5],[-70,1.3],[-70,-4],[-73.6,-7],[-73,-9.4],[-70,-11],[-65.3,-10],[-60,-15.2],[-58,-19.8],[-62.4,-22],[-67.9,-22.8],[-70.3,-18.3],[-75.8,-14.8],[-79.3,-7.5],[-81.2,-4.5],[-80,-2.5],[-80.3,0],[-78.9,1.4],[-77.3,3.8],[-77.6,6.5]]
      ] },
    { id: 'bra', name: 'Brazil', dev: 300, sec: 0.4, dig: 0.7, wealth: 0.45, mob: 0.65, hub: [-50, -10],
      poly: [
        [[-73.6,-7],[-70,-4],[-70,1.3],[-67.8,1.5],[-64,4],[-60,1.2],[-57,1.9],[-54,2.2],[-51.6,4.2],[-50,1.5],[-48.5,-0.8],[-44,-2.5],[-38.5,-3.8],[-35,-5.5],[-35,-9],[-38.9,-13.5],[-39.2,-17.8],[-41,-22],[-44.5,-23.3],[-48.6,-26.5],[-48.6,-28.5],[-53.4,-33.7],[-55.6,-31],[-57.6,-30.2],[-53.8,-27],[-54.5,-25.6],[-58,-24],[-58,-19.8],[-60,-15.2],[-65.3,-10],[-70,-11],[-73,-9.4]]
      ] },
    { id: 'scn', name: 'Southern Cone', dev: 110, sec: 0.42, dig: 0.7, wealth: 0.5, mob: 0.55, hub: [-65, -35],
      poly: [
        [[-70.3,-18.3],[-67.9,-22.8],[-62.4,-22],[-58,-19.8],[-58,-24],[-54.5,-25.6],[-53.8,-27],[-57.6,-30.2],[-55.6,-31],[-53.4,-33.7],[-54.9,-34.9],[-58.4,-34.5],[-57,-36.5],[-57.7,-38.2],[-62.2,-38.8],[-62.3,-40.8],[-65,-41],[-63.8,-42.2],[-65.3,-45],[-67.5,-46.5],[-65.8,-47.8],[-69,-51.5],[-68.3,-52.7],[-71,-54],[-74.5,-52],[-75.5,-47],[-73.5,-43],[-73.5,-37.5],[-71.5,-32],[-71.4,-26],[-70.3,-21]],
        [[-68.5,-52.8],[-65.2,-54.8],[-68.5,-55.3],[-70.5,-54]]
      ] },
    { id: 'uki', name: 'UK & Ireland', dev: 190, sec: 0.76, dig: 0.92, wealth: 0.85, mob: 0.3, hub: [-2.5, 53.5],
      poly: [
        [[-5.7,50.1],[-3,50.6],[1.3,51.1],[1.7,52.7],[0.3,53.4],[-0.2,54.4],[-1.6,55.6],[-2,57.6],[-3.6,57.7],[-3,58.6],[-5,58.6],[-6.2,56.8],[-5.6,55.4],[-4.9,54.8],[-3.2,54.6],[-3,53.4],[-4.6,53.2],[-4.2,52.4],[-5.2,51.8],[-3.4,51.4]],
        [[-10.2,51.6],[-6.3,52.2],[-6,53.5],[-5.6,54.7],[-7.3,55.4],[-8.7,55.1],[-10,54.2],[-9.5,52.8]]
      ] },
    { id: 'weu', name: 'Western Europe', dev: 380, sec: 0.72, dig: 0.9, wealth: 0.85, mob: 0.3, hub: [1, 44.5],
      poly: [
        [[-9,43],[-8.9,41],[-9.5,38.8],[-8.8,37],[-6.2,36.6],[-5.5,36],[-2.2,36.7],[-0.4,38],[0.2,39.6],[0.9,41],[3.2,41.9],[3.1,43.1],[4.6,43.4],[6.6,43.1],[7.6,43.8],[6.9,45.9],[6.1,46.2],[7.6,47.6],[8.2,49],[6.4,49.5],[6,51],[6.9,52.2],[7.1,53.5],[4.8,53],[3.4,51.4],[1.6,51],[1.3,50.1],[-1.4,49.6],[-1.9,48.6],[-4.7,48.5],[-4.5,47.7],[-2.2,47.2],[-1.2,46],[-1.4,44.4],[-1.8,43.4],[-4.5,43.4],[-8,43.7]]
      ] },
    { id: 'ceu', name: 'Central Europe', dev: 300, sec: 0.73, dig: 0.9, wealth: 0.8, mob: 0.3, hub: [15, 51],
      poly: [
        [[7.1,53.5],[6.9,52.2],[6,51],[6.4,49.5],[8.2,49],[7.6,47.6],[9.6,47.5],[12.2,47.7],[13,46.6],[16.1,46.7],[16.5,46.5],[18.8,45.9],[21,46.2],[22.1,47.9],[22.6,49.1],[24.1,50.6],[23.6,52.1],[23.5,53.9],[22.7,54.4],[19.6,54.4],[16.5,54.6],[14.2,53.9],[12,54.2],[11,54],[8.6,54.9],[8.6,53.9]]
      ] },
    { id: 'seu', name: 'Southern Europe & Balkans', dev: 220, sec: 0.55, dig: 0.8, wealth: 0.6, mob: 0.4, hub: [20, 42.5],
      poly: [
        [[6.9,45.9],[7.6,43.8],[8.8,44.4],[10.2,43.9],[11.1,42.4],[12.3,41.7],[14,40.8],[15.6,40],[15.7,38.2],[16.6,38.4],[17.2,39],[16.6,39.7],[17.2,40.4],[18.5,40.2],[17,41.1],[16,41.9],[14,42.6],[12.4,44.3],[12.3,45.3],[13.7,45.7],[12.4,46.8],[10.4,46.9],[9.6,47.5],[7.6,47.6],[6.1,46.2]],
        [[12.4,38.1],[15.6,38.3],[15.1,36.7],[12.6,37.6]],
        [[8.4,41],[9.7,41],[9.6,39.2],[8.4,39]],
        [[13.7,45.7],[16.1,46.7],[16.5,46.5],[18.8,45.9],[21,46.2],[22.1,47.9],[24.9,47.8],[26.6,48.3],[28.2,46.4],[28.2,45.5],[29.7,45.2],[28.6,43.7],[28,42],[26.2,41.3],[24.2,40.8],[23.3,39.9],[22.6,38.3],[24,38.1],[23,36.5],[21.6,36.9],[21.1,38.3],[20.2,39.6],[19.4,41.8],[18.4,42.6],[17,43.2],[15.2,44.3],[14.6,45.3]],
        [[23.5,35.3],[26.3,35.2],[25.5,35],[24,34.9]]
      ] },
    { id: 'nor', name: 'Nordics', dev: 90, sec: 0.82, dig: 0.96, wealth: 0.92, mob: 0.3, hub: [17, 63],
      poly: [
        [[5,58.3],[7.2,58],[9.5,59],[10.6,59.9],[11.3,59],[11.9,57.6],[12.7,56.2],[14.2,55.4],[16,56],[16.6,57.5],[16.6,59.2],[18.8,60],[17.3,61.4],[17.5,62.5],[19.5,63.6],[21.5,64.5],[22.2,65.8],[25.3,65.2],[24.6,64.4],[22,63.3],[21.4,61.2],[22.9,59.9],[26.3,60.4],[27.8,60.5],[29.7,61.5],[31.3,62.8],[29.8,64],[30,66.5],[29,68.9],[28.5,70],[26,70.9],[23,70.8],[18.5,70],[16,68.6],[13.5,66.8],[12.2,65],[10.5,63.6],[7.2,62.6],[5,61.6],[4.9,60]],
        [[8.1,55.6],[8.6,57.1],[10.5,57.7],[10.6,56.3],[12.6,55.6],[11,54.8],[9.6,54.9],[8.6,54.9]],
        [[-24,64.9],[-22.2,66.4],[-18,66.2],[-14.5,66.3],[-13.5,65],[-15,64.3],[-18.7,63.4],[-22.7,63.8]],
        [[-55,60.3],[-43,59.9],[-38.5,65.5],[-31,68.2],[-22,70.4],[-22.5,72.5],[-18.5,76.5],[-17,80],[-30,83.3],[-50,82.5],[-62,81.8],[-72,78.5],[-66,76],[-58.5,75.6],[-55,71],[-53.5,68.5],[-52.5,65.5],[-50.5,63]]
      ] },
    { id: 'eeu', name: 'Eastern Europe', dev: 110, sec: 0.45, dig: 0.7, wealth: 0.4, mob: 0.5, hub: [29, 51],
      poly: [
        [[23.5,53.9],[23.6,52.1],[24.1,50.6],[22.6,49.1],[22.1,47.9],[24.9,47.8],[26.6,48.3],[28.2,46.4],[28.2,45.5],[29.7,45.2],[30.5,46.4],[33.5,46],[32.5,45.3],[33.6,44.4],[35.3,44.6],[36.5,45.3],[35,45.6],[35.8,46.5],[38.2,47.1],[40,48],[40,49.6],[38.2,50.1],[35.4,52.2],[31.8,52.1],[32.8,53.3],[31.6,54.4],[30.9,55.6],[28.2,56.2],[27.6,57.4],[28,59.5],[23.5,59.3],[21.8,57.5],[21,56.8],[21.1,55.6],[22.7,54.4]]
      ] },
    { id: 'rus', name: 'Russia', dev: 300, sec: 0.6, dig: 0.75, wealth: 0.5, mob: 0.45, hub: [95, 62],
      poly: [
        [[28,59.5],[27.6,57.4],[28.2,56.2],[30.9,55.6],[31.6,54.4],[32.8,53.3],[31.8,52.1],[35.4,52.2],[38.2,50.1],[40,49.6],[40,48],[38.2,47.1],[39.5,46],[37.5,44.7],[40,43.4],[43.5,42.6],[46.5,41.9],[48,41.8],[47.5,43.2],[47.3,45],[49.5,46.4],[48.7,47.8],[46.6,48.5],[47,50],[48.7,50.6],[51,51.7],[55,50.6],[59,50.9],[61.4,50.8],[61,53],[65,54.6],[69,55.4],[73.4,54],[76.5,54.2],[80,51],[83.4,51],[87,49.2],[90,50.6],[94,50.4],[98,50.2],[98,52],[102.8,51.4],[108,49.5],[116.7,49.9],[119.5,52.6],[123,53.5],[126.3,52.8],[127.6,50],[130.6,48.9],[133,48.3],[134.8,48.3],[133.1,45.1],[131,43],[132.8,42.8],[135.5,43.8],[138.2,46.5],[140.6,49.5],[140.5,53.3],[137,54],[135.3,54.8],[137.6,56.6],[140.6,57.8],[143.4,59.3],[148.5,59.3],[152.2,59],[155,59.3],[156.8,61.6],[160,61.8],[163.2,62.3],[160.2,59.3],[156.8,57.6],[156,52.8],[157.5,51.5],[160,53],[162.2,56.2],[163.4,58.3],[165,60.2],[170.3,60],[173.7,61.6],[177.5,62.5],[179,62.3],[180,64.9],[180,68.9],[176,69.8],[170.6,70.1],[160,69.6],[152,70.9],[146,72.4],[140,72.5],[130,71],[128,72.8],[120,73],[113,73.6],[110,76.6],[104,77.7],[99,76.4],[93.3,75.7],[87,75.1],[86.6,73.9],[80.5,72.4],[80.6,73.5],[74.5,72.9],[72.6,72.1],[72.6,70.6],[73,69],[68.5,68.1],[66.8,69.5],[68,71],[69.1,73],[66.5,71.4],[64.5,69.4],[60,68.5],[55.4,68.4],[53,68.6],[48.3,67.8],[44.3,68.4],[46.3,66.7],[42.6,66.4],[40,66.3],[38.4,64.6],[36.4,64.4],[34.9,65.8],[33,66.6],[36.6,66.6],[41,67.4],[41,68.9],[33,69.4],[29,68.9],[30,66.5],[29.8,64],[31.3,62.8],[29.7,61.5],[27.8,60.5]],
        [[51.5,71.5],[57,70.6],[55,72.4],[56,73.7],[60,76],[66.5,76.8],[63,75],[57,73.3],[54.5,72.6]],
        [[137,75],[142,73.4],[150,75],[146,75.6]],
        [[142,46],[143.5,49],[144.6,49],[142.6,53],[143,54.3],[141.8,53],[141.8,48.5]],
        [[-180,68.9],[-174,67],[-171,66.2],[-173,64.5],[-180,65]]
      ] },
    { id: 'mde', name: 'Middle East', dev: 420, sec: 0.5, dig: 0.75, wealth: 0.6, mob: 0.6, hub: [45, 28],
      poly: [
        [[26.2,41.3],[26.3,40.1],[26.1,39.4],[26.9,38.4],[27.3,37],[28.4,36.7],[30.5,36.3],[32.6,36.1],[34.6,36.8],[35.9,36.4],[35.8,35.4],[35,33.4],[34.2,31.3],[34.9,29.5],[36,28],[36.9,26.1],[38.4,23.8],[39.1,21.6],[40.7,19.4],[42.7,16.5],[42.8,15],[43.4,12.7],[45,12.9],[49,14.3],[52.2,15.6],[55.3,17.3],[57.4,18.9],[59.8,22.5],[58.6,23.6],[56.4,24.9],[56.3,26.3],[55.2,25.5],[54,24.2],[51.6,24.4],[51.6,25.9],[50.1,25.8],[50.1,26.6],[48.5,28.5],[48,30],[48.9,30.3],[50.2,30.1],[51.4,27.9],[54.7,26.5],[57.3,25.9],[61.6,25.2],[62.4,26.4],[63.2,27.2],[61.8,28.6],[60.9,29.8],[61.7,31.4],[60.6,33.5],[61.2,35.6],[60.2,36.6],[59,37.5],[56,38.1],[53.9,37.3],[51.3,36.8],[49,38.3],[48.6,39.6],[47.9,40.9],[46.5,41.9],[43.5,42.6],[41.6,41.5],[40.3,41],[36.9,41.3],[35.1,42],[33.3,42],[31.2,41.1],[29.2,41.2],[28,42],[27,42.1]],
        [[32.3,35.1],[34.1,35.5],[34,34.6],[32.7,34.7]]
      ] },
    { id: 'cas', name: 'Central Asia', dev: 110, sec: 0.3, dig: 0.5, wealth: 0.3, mob: 0.7, hub: [65, 44],
      poly: [
        [[49.5,46.4],[48.7,47.8],[46.6,48.5],[47,50],[48.7,50.6],[51,51.7],[55,50.6],[59,50.9],[61.4,50.8],[61,53],[65,54.6],[69,55.4],[73.4,54],[76.5,54.2],[80,51],[83.4,51],[87,49.2],[85.5,47.1],[83,47.2],[82.3,45.5],[80.2,45],[80.2,42.2],[78,41.5],[75,40.4],[73.7,39.4],[74.9,37.2],[72.5,36.9],[71.2,36.1],[71.1,34.5],[69.5,33.9],[70.3,31.7],[66.7,30],[63.3,29.5],[60.9,29.8],[61.7,31.4],[60.6,33.5],[61.2,35.6],[60.2,36.6],[59,37.5],[56,38.1],[53.9,37.3],[53.7,39.5],[53,40.6],[54.7,41.1],[53,42.1],[52.4,42],[52.7,44],[50.4,44.5],[51.2,45.4],[53.1,46.8]]
      ] },
    { id: 'sas', name: 'South Asia', dev: 1400, sec: 0.35, dig: 0.55, wealth: 0.3, mob: 0.85, hub: [78, 22],
      poly: [
        [[61.6,25.2],[64.5,25.3],[66.6,25.4],[67.5,23.9],[68.7,23],[70.2,22.6],[69,22.3],[70.4,20.9],[72.7,21.2],[72.9,19],[73.4,16],[74.6,13.3],[75.8,11],[76.5,9],[77.5,8],[78.2,8.9],[79.2,9.3],[79.9,10.3],[79.9,12.5],[80.3,13.9],[80.1,15.6],[81.3,16.4],[82.3,17],[84.2,18.3],[86.5,19.9],[87,21.5],[88.9,21.6],[90.5,22],[91.8,22.3],[92.3,21],[92.7,22.5],[93.2,24.5],[94.6,25.3],[95.3,26.7],[96.6,27.4],[97.3,28.2],[96,29.4],[94.5,29.2],[92,27.8],[89.7,28],[88.1,27.9],[86,27.9],[84.5,28.6],[81,30.2],[79.6,30.9],[78.7,31.9],[78.8,33.5],[77.8,35.5],[75.9,36.7],[74.9,37.2],[72.5,36.9],[71.2,36.1],[71.1,34.5],[69.5,33.9],[70.3,31.7],[66.7,30],[63.3,29.5],[62.4,29.4],[60.9,29.8],[61.8,28.6],[63.2,27.2],[62.4,26.4]],
        [[79.8,6.2],[79.9,8.2],[80.3,9.8],[81.4,8.3],[81.9,7.2],[81.2,6.2],[80.4,5.9]]
      ] },
    { id: 'chn', name: 'China & Mongolia', dev: 2000, sec: 0.65, dig: 0.85, wealth: 0.6, mob: 0.6, hub: [104, 34],
      poly: [
        [[75,40.4],[78,41.5],[80.2,42.2],[80.2,45],[82.3,45.5],[83,47.2],[85.5,47.1],[87,49.2],[90,50.6],[94,50.4],[98,50.2],[98,52],[102.8,51.4],[108,49.5],[116.7,49.9],[119.5,52.6],[123,53.5],[126.3,52.8],[127.6,50],[130.6,48.9],[133,48.3],[134.8,48.3],[133.1,45.1],[131,43],[130.6,42.4],[129.6,42.4],[128,42],[126.9,41.8],[125.3,40.6],[124.3,39.9],[121.7,40.9],[121.4,39.5],[121.6,38.9],[121.1,38.7],[117.7,39],[118.9,37.4],[121,37.8],[122.5,37.3],[120.6,36.1],[119.2,35],[120.3,34.3],[121,32.5],[121.9,31],[121.8,29.5],[121.4,28.2],[119.6,25.7],[117.3,23.6],[116.5,23],[113.6,22.2],[110.6,21.2],[110.3,20.3],[109.7,21.5],[108,21.6],[106.7,22.8],[105.3,23.3],[103,22.6],[102,22.4],[101.5,21.4],[100.1,21.6],[98.8,24.1],[97.7,25.1],[98.6,27.6],[97.3,28.2],[96.6,27.4],[96,29.4],[94.5,29.2],[92,27.8],[89.7,28],[88.1,27.9],[86,27.9],[84.5,28.6],[81,30.2],[79.6,30.9],[78.7,31.9],[78.8,33.5],[77.8,35.5],[75.9,36.7],[74.9,37.2],[73.7,39.4]],
        [[120.1,23],[121.1,25.2],[121.9,25],[121.4,23.4],[120.8,21.9]],
        [[108.6,19.2],[110.4,20.1],[111,19.6],[109.6,18.2]]
      ] },
    { id: 'kor', name: 'Korean Peninsula', dev: 170, sec: 0.76, dig: 0.97, wealth: 0.75, mob: 0.5, hub: [127.6, 38],
      poly: [
        [[124.3,39.9],[125.3,40.6],[126.9,41.8],[128,42],[129.6,42.4],[130.6,42.4],[129.7,40.8],[127.5,39.6],[128.4,38.6],[129.4,37],[129.5,35.4],[128.5,34.8],[126.3,34.4],[126.5,35.9],[126.8,37.6],[125.5,37.7],[124.7,38.1],[125.3,39.5]]
      ] },
    { id: 'jpn', name: 'Japan', dev: 400, sec: 0.76, dig: 0.94, wealth: 0.85, mob: 0.4, hub: [138.5, 36.5],
      poly: [
        [[130.2,31.3],[130.9,31],[131.4,31.4],[132,33.1],[131.2,33.9],[132.4,34.3],[133.5,34.3],[135.1,34.6],[135.5,33.5],[136.8,34.3],[137.4,34.7],[138.8,34.6],[139.8,35.1],[140.9,35.7],[140.6,36.9],[141,38.3],[142,39.6],[141.4,41.4],[140,40.6],[139.8,38.8],[138.5,37.4],[137.3,36.8],[136.7,37.3],[136,35.7],[133,35.5],[131.4,34.4],[130.9,34],[129.6,33.3],[129.8,32.6]],
        [[132.6,33.4],[134.7,33.8],[134.3,34.3],[133,34.2]],
        [[140,41.5],[140.2,43.2],[141.6,45.4],[142.6,44.6],[145.5,43.3],[143.3,42],[141.2,42.4]]
      ] },
    { id: 'sea', name: 'Southeast Asia', dev: 600, sec: 0.4, dig: 0.7, wealth: 0.4, mob: 0.8, hub: [102, 15.5],
      poly: [
        [[92.3,21],[92.7,20.2],[93.7,19],[94.3,18.2],[94.4,16.2],[95.4,15.8],[97.6,16.6],[97.8,14.9],[98.6,13],[98.6,9.6],[98.3,8],[98.8,7.9],[100,6.6],[100.3,5.2],[101.3,2.9],[103.5,1.4],[104.2,1.4],[103.4,4.1],[102.2,6.2],[100.6,7.3],[100,9.3],[99.2,10.5],[99.9,12.6],[100.9,13.4],[102.6,12.2],[103,11],[104.8,10.4],[104.8,8.6],[106.5,9.5],[107.6,10.5],[109.2,11.6],[109.3,13.4],[108.8,15.4],[106.6,17.6],[105.7,19],[106.7,20.7],[107.9,21.5],[106.7,22.8],[105.3,23.3],[103,22.6],[102,22.4],[101.5,21.4],[100.1,21.6],[98.8,24.1],[97.7,25.1],[98.6,27.6],[97.3,28.2],[96.6,27.4],[95.3,26.7],[94.6,25.3],[93.2,24.5],[92.7,22.5]],
        [[120,18.5],[122.3,18.5],[122.1,16.3],[121.6,15.6],[121.8,14.2],[124,13.1],[123.2,13.5],[121.5,13.8],[120.6,14.4],[119.8,16.3]],
        [[121.9,7],[122.8,7.9],[123.7,8.6],[125.4,9],[126.4,8.6],[126.6,7.3],[126,6.2],[125.4,5.6],[124,6.4],[122.5,7.5]],
        [[122,10.4],[123.3,11.1],[124.4,11.4],[125.7,11.1],[125.2,10.2],[124.1,9.6],[123,9.1],[122.4,9.7]],
        [[117.2,8.4],[119.3,10.4],[119.6,11.3],[118.6,10.1]]
      ] },
    { id: 'ind', name: 'Indonesia & PNG', dev: 400, sec: 0.33, dig: 0.6, wealth: 0.35, mob: 0.85, hub: [114, -2],
      poly: [
        [[95.3,5.6],[97.5,5.2],[98.6,3.9],[100.4,2.2],[101.8,0.9],[103.8,-1],[104.9,-2.3],[106,-3.1],[105.8,-5.8],[104.6,-5.9],[102.3,-4],[101,-2.5],[100.3,-0.9],[99.2,0.2],[98.6,1.8],[97.2,3.3]],
        [[105.2,-6.8],[106.4,-6],[108.6,-6.7],[110.6,-6.4],[112.7,-6.9],[114.6,-7.7],[114.4,-8.7],[111,-8.2],[108.2,-7.8],[106.5,-7.4]],
        [[109,1.5],[109.7,2],[111.2,1.9],[113,3.1],[114.6,4.6],[115.5,5],[116.7,6.9],[117.7,6.4],[119.2,5.4],[118.4,4.9],[117.9,4],[118,1],[117.5,0.1],[116.6,-1.5],[116.5,-3.9],[114.6,-4],[113,-3.2],[111.2,-3],[110.2,-2.9],[110,-1.7],[109,-0.5]],
        [[119.4,-5.5],[118.8,-2.8],[119.8,0.2],[120.8,1.3],[124.8,1.5],[121,0.5],[120.2,-0.4],[120.8,-1.4],[123.3,-0.8],[121.3,-1.9],[122.6,-4.7],[121.5,-4.6],[120.4,-2.9],[120.4,-5.5]],
        [[131,-1.5],[134,-0.8],[137,-1.5],[141,-2.6],[144.6,-3.8],[147.5,-6],[147.2,-7.8],[150,-10.5],[146.4,-8.6],[143.5,-9],[141,-9.1],[139.2,-8.1],[138,-6.5],[138.3,-5],[135.2,-4.4],[132.4,-3],[133.5,-4],[132,-3.4],[130.8,-2.2]],
        [[115.5,-8.5],[116.5,-8.2],[119,-8.6],[121.5,-8.5],[123.5,-8.2],[125,-8.4],[127,-8.3],[124.5,-9.9],[123.4,-10.3],[120,-10.2],[118,-8.8],[116,-8.9]]
      ] },
    { id: 'aus', name: 'Australia & NZ', dev: 120, sec: 0.74, dig: 0.9, wealth: 0.88, mob: 0.3, hub: [134, -25],
      poly: [
        [[113.6,-22],[113.9,-26],[115,-30],[115,-34.3],[117.9,-35.1],[121.5,-33.8],[123.6,-33.9],[126,-32.3],[131.2,-31.5],[134.2,-32.8],[136,-34.9],[137.8,-32.6],[138,-35.6],[140,-37.8],[143.5,-38.8],[146.3,-39.1],[149.9,-37.5],[150.6,-34.8],[152.9,-31],[153.6,-28],[153,-25],[150.8,-22.6],[149.5,-22.3],[146.3,-19],[145.3,-14.9],[143.5,-14],[142.5,-10.7],[141.6,-13.4],[141.6,-17],[139.3,-17.4],[136.5,-15.5],[135.8,-15],[136.9,-12.3],[132.6,-11.5],[131,-12.2],[129.4,-14.9],[127.5,-14],[126,-14.2],[124.4,-16.3],[122.2,-17.4],[121,-19.6],[118.8,-20.3],[117,-20.7]],
        [[144.6,-40.7],[148.3,-40.9],[148,-43.2],[146,-43.6],[145.2,-42.2]],
        [[172.6,-34.4],[174.4,-35.9],[174.9,-37],[176,-37.6],[178.5,-37.7],[177.9,-39.2],[176.9,-39.6],[175.2,-41.6],[174.6,-40],[173.8,-39.2],[174.6,-38.6],[173.2,-35.3]],
        [[172.7,-40.5],[174.3,-41.4],[173.9,-42.4],[172.7,-43.4],[171.2,-44.4],[170.6,-45.9],[169.3,-46.6],[166.5,-46.1],[167.1,-45.1],[168.4,-44],[170.8,-42.7],[172.1,-41]]
      ] },
    { id: 'naf', name: 'North Africa', dev: 230, sec: 0.3, dig: 0.55, wealth: 0.35, mob: 0.75, hub: [9, 27],
      poly: [
        [[-17,21],[-16,23.7],[-14.5,26.2],[-13,27.7],[-9.8,29.6],[-9.6,31.5],[-9.3,32.6],[-6.8,34],[-5.9,35.8],[-5,35.2],[-2,35.1],[1,36.5],[5,36.8],[8.6,36.9],[10.3,37.3],[11,36.8],[10.6,35.6],[11.1,35.2],[10,34.3],[11.5,33.1],[15.3,32.3],[18.4,30.4],[19.9,30.9],[20.1,32.2],[22.3,32.9],[25,31.6],[29,30.9],[32.3,31.3],[34.2,31.3],[34.9,29.5],[33.6,27.9],[32.4,29.9],[32.6,28],[33.9,26.9],[35.6,23.1],[37,22],[24,20],[16,23.4],[15,22.6],[4,19.2],[-5,19.5],[-12,21]]
      ] },
    { id: 'waf', name: 'West Africa', dev: 300, sec: 0.2, dig: 0.4, wealth: 0.2, mob: 0.9, hub: [-3, 12],
      poly: [
        [[-17,21],[-12,21],[-5,19.5],[4,19.2],[15,22.6],[16,20.5],[15.5,15.5],[14.6,13],[14.2,12],[13.4,10.3],[12.2,8.4],[10,6.8],[8.8,4.6],[7.1,4.4],[5.9,4.3],[4.5,6.3],[2.7,6.3],[1,5.9],[-2,4.8],[-4,5.2],[-7.5,4.4],[-9.7,5.6],[-11.5,6.9],[-13.3,8.9],[-15,10.8],[-16.7,12.4],[-17.2,14.6],[-16.5,16.3],[-16.2,19.4]]
      ] },
    { id: 'caf', name: 'Central Africa', dev: 130, sec: 0.15, dig: 0.3, wealth: 0.15, mob: 0.9, hub: [20, 1],
      poly: [
        [[8.8,4.6],[9.7,3.2],[9.4,1],[9.3,-0.6],[8.8,-1],[10,-2.8],[11.1,-3.9],[12.2,-5.8],[16,-7],[22,-11],[24,-11],[28,-8.5],[30.5,-8.3],[29.2,-4.5],[29.6,-1.4],[30.5,1],[31.2,3.8],[27.5,5],[23.5,8.7],[22,12.5],[23.8,15.5],[24,20],[16,23.4],[15,22.6],[16,20.5],[15.5,15.5],[14.6,13],[14.2,12],[13.4,10.3],[12.2,8.4],[10,6.8]]
      ] },
    { id: 'eaf', name: 'East Africa', dev: 240, sec: 0.22, dig: 0.4, wealth: 0.2, mob: 0.9, hub: [36, 5],
      poly: [
        [[37,22],[38.6,18],[39.7,15.1],[41.2,14.4],[43.2,12.4],[44.5,10.4],[46.5,10.7],[51.3,11.8],[51,10.4],[48.9,5.5],[46,2],[43.5,-0.5],[41.5,-1.7],[40.2,-2.8],[39.4,-4.7],[38.8,-6.5],[39.4,-8],[39.7,-10],[40.4,-10.4],[38,-11.3],[35,-11.5],[33.4,-9.5],[30.5,-8.3],[29.2,-4.5],[29.6,-1.4],[30.5,1],[31.2,3.8],[27.5,5],[23.5,8.7],[22,12.5],[23.8,15.5],[24,20]]
      ] },
    { id: 'saf', name: 'Southern Africa', dev: 200, sec: 0.38, dig: 0.55, wealth: 0.35, mob: 0.8, hub: [25, -22],
      poly: [
        [[12.2,-5.8],[13.2,-8.6],[13.6,-11.8],[12.5,-13.6],[11.8,-17],[13.2,-20.5],[14.5,-22.5],[15.2,-27],[16.5,-28.6],[17.5,-30.7],[18.3,-31.9],[18.4,-34.1],[20,-34.8],[22.6,-34],[25.6,-34],[28,-32.9],[31,-29.3],[32.4,-28.5],[32.9,-26],[32.6,-25.6],[35.5,-24],[35.4,-21.8],[34.8,-19.8],[36.8,-18],[39.5,-16.6],[40.6,-15.5],[40.4,-10.4],[38,-11.3],[35,-11.5],[33.4,-9.5],[30.5,-8.3],[28,-8.5],[24,-11],[22,-11],[16,-7]],
        [[44,-25],[47.1,-25],[49.4,-18],[50.2,-15.5],[49.3,-12],[47.6,-14.7],[44.4,-16.3],[43.3,-21.8]]
      ] }
  ];

  ZD.REGION_INDEX = {};
  ZD.REGIONS.forEach(function (r, i) { ZD.REGION_INDEX[r.id] = i; });

  // Undersea / backbone fibre (visible arcs on the map)
  ZD.CABLES = [
    ['usa','can'],['usa','mex'],['usa','cam'],['usa','uki'],['usa','weu'],['usa','bra'],['usa','jpn'],['usa','aus'],['usa','chn'],
    ['can','uki'],['can','jpn'],['cam','and'],['and','bra'],['bra','scn'],['and','scn'],['bra','weu'],['bra','saf'],
    ['uki','weu'],['uki','nor'],['weu','ceu'],['weu','naf'],['weu','waf'],['ceu','eeu'],['ceu','nor'],['ceu','seu'],['ceu','rus'],
    ['seu','mde'],['seu','naf'],['nor','rus'],['eeu','rus'],['rus','cas'],['rus','chn'],['mde','sas'],['mde','eaf'],['mde','naf'],
    ['mde','cas'],['sas','sea'],['sas','eaf'],['sea','chn'],['sea','ind'],['chn','kor'],['chn','jpn'],['kor','jpn'],['jpn','sea'],
    ['ind','aus'],['sea','aus'],['waf','caf'],['waf','saf'],['eaf','saf'],['sas','saf']
  ];

  // Shared land borders (LAN / USB / local traffic)
  ZD.LAND = [
    ['usa','can'],['usa','mex'],['mex','cam'],['cam','and'],['and','bra'],['and','scn'],['bra','scn'],
    ['weu','ceu'],['weu','seu'],['ceu','seu'],['ceu','eeu'],['ceu','nor'],['seu','eeu'],['seu','mde'],
    ['nor','rus'],['eeu','rus'],['rus','mde'],['rus','cas'],['rus','chn'],['rus','kor'],['mde','cas'],['mde','sas'],
    ['mde','naf'],['cas','sas'],['cas','chn'],['sas','chn'],['sas','sea'],['chn','sea'],['chn','kor'],
    ['naf','waf'],['naf','caf'],['naf','eaf'],['waf','caf'],['caf','eaf'],['caf','saf'],['eaf','saf']
  ];

  ZD.INFRA = ['power', 'finance', 'telecom', 'health', 'transport', 'water'];
  ZD.INFRA_LABEL = {
    power: 'Power Grid', finance: 'Banks & Finance', telecom: 'Telecom',
    health: 'Hospitals', transport: 'Transport', water: 'Water & Industry'
  };
  ZD.INFRA_ICON = { power: '⚡\uFE0E', finance: '$', telecom: '◉', health: '✚', transport: '⇄', water: '≋' };

  ZD.ALERT_NAMES = ['NOMINAL', 'ADVISORY', 'EMERGENCY PATCHING', 'CABLES CUT', 'INTERNET SHUTDOWN'];

  // ---------------------------------------------------------------------------
  // UPGRADE TREES
  // tree: vec (vectors) | eva (evasion) | pay (payloads). pos: [col,row] in the lab grid.
  // req: any-of prerequisites. fx: effects added when owned. tags: used for type cost modifiers.
  // ---------------------------------------------------------------------------
  ZD.UPGRADES = [
    // ---------------- VECTORS ----------------
    { id: 'phish1', tree: 'vec', pos: [0,0], name: 'Phishing Emails', glyph: '✉', cost: 7,
      desc: '"Your package could not be delivered." Works on roughly everyone, eventually.',
      fx: { inf: 0.3 } },
    { id: 'phish2', tree: 'vec', pos: [1,0], name: 'Spear Phishing', glyph: '✉²', cost: 12, req: ['phish1'],
      desc: 'Personalised lures using scraped LinkedIn data. "Hi Dave, re: the Q3 thing."',
      fx: { inf: 0.35, sec: 0.04, aff: { wealth: 0.2 } } },
    { id: 'phish3', tree: 'vec', pos: [2,0], name: 'Deepfake Whaling', glyph: '✉³', cost: 18, req: ['phish2'],
      desc: 'An AI-cloned CEO voice asks finance to "urgently install this update." They do.',
      fx: { inf: 0.4, sec: 0.07, aff: { wealth: 0.35 } } },
    { id: 'qr', tree: 'vec', pos: [3,0], name: 'QR Code Stickers', glyph: '▦', cost: 13, req: ['phish3', 'social'],
      desc: 'Stickers slapped over every parking meter and restaurant menu on Earth.',
      fx: { inf: 0.3, aff: { mobile: 0.35 }, land: 0.3 } },
    { id: 'usb1', tree: 'vec', pos: [0,1], name: 'Free USB Sticks', glyph: '⎘', cost: 6,
      desc: 'Left in car parks labelled "SALARIES 2027". Curiosity does the rest.',
      fx: { land: 0.5, aff: { lowsec: 0.3 } } },
    { id: 'usb2', tree: 'vec', pos: [1,1], name: 'Conference Swag', glyph: '⎘²', cost: 11, req: ['usb1'],
      desc: 'Branded charging cables handed out at security conferences. The irony is free.',
      fx: { land: 0.6, cable: 0.2, airgap: 0.1 } },
    { id: 'crack', tree: 'vec', pos: [2,1], name: 'Cracked Software', glyph: '☠', cost: 10, req: ['usb2', 'phish2'],
      desc: 'Bundled with "FREE_PhotoEditor_PRO_full_version_REAL.exe". 4.9 stars.',
      fx: { inf: 0.3, cable: 0.25, aff: { lowsec: 0.4 } } },
    { id: 'cloud', tree: 'vec', pos: [3,1], name: 'Cloud Sync Hijack', glyph: '☁', cost: 20, req: ['crack', 'social'],
      desc: 'Rides along with shared folders. Every "Final_v7_REAL_final.docx" is a carrier.',
      fx: { cable: 0.7, inf: 0.3, aff: { digital: 0.3 } } },
    { id: 'mob1', tree: 'vec', pos: [0,2], name: 'Smishing', glyph: '✆', cost: 6,
      desc: 'SMS: "Ur bank acct is locked, tap here 2 unlock." Thumbs are faster than brains.',
      fx: { inf: 0.25, aff: { mobile: 0.5 } } },
    { id: 'mob2', tree: 'vec', pos: [1,2], name: 'Fake Flashlight App', glyph: '✆²', cost: 11, req: ['mob1'],
      desc: 'Requests access to contacts, camera, microphone and soul. 10M+ downloads.',
      fx: { inf: 0.35, aff: { mobile: 0.6 } } },
    { id: 'social', tree: 'vec', pos: [2,2], name: 'Viral Meme Links', glyph: '♺', cost: 10, req: ['mob2', 'phish2'],
      desc: '"You won\'t BELIEVE what this cat did." Shared across every border within hours.',
      fx: { cable: 0.5, inf: 0.2 } },
    { id: 'iot1', tree: 'vec', pos: [0,3], name: 'Default Passwords', glyph: '⌂', cost: 8,
      desc: 'admin / admin. It works on 40% of the planet\'s routers and one nuclear-adjacent kettle.',
      fx: { inf: 0.25, aff: { digital: 0.4 } } },
    { id: 'iot2', tree: 'vec', pos: [1,3], name: 'Smart Fridge Army', glyph: '⌂²', cost: 13, req: ['iot1'],
      desc: 'Fridges, doorbells, baby monitors. None of them have been patched since manufacture.',
      fx: { inf: 0.35, aff: { digital: 0.5 }, ddos: 0.25 } },
    { id: 'bt', tree: 'vec', pos: [2,3], name: 'Bluetooth Proximity', glyph: 'ᛒ', cost: 12, req: ['iot2', 'mob2'],
      desc: 'Hops between devices on buses, trains and planes. Your earbuds are now a vector.',
      fx: { land: 0.6, inf: 0.2, cable: 0.2 } },
    { id: 'worm1', tree: 'vec', pos: [0,4], name: 'Port Scanner', glyph: '⌖', cost: 9,
      desc: 'Knocks on every open door on the internet. Plenty are open.',
      fx: { inf: 0.3, land: 0.3, aff: { digital: 0.2 } } },
    { id: 'worm2', tree: 'vec', pos: [1,4], name: 'Lateral Movement', glyph: '⇶', cost: 14, req: ['worm1'],
      desc: 'Once inside a network, it spreads machine to machine like gossip in an open-plan office.',
      fx: { inf: 0.45, aff: { digital: 0.3 } } },
    { id: 'worm3', tree: 'vec', pos: [2,4], name: 'Wormable RCE', glyph: '⇶²', cost: 22, req: ['worm2'],
      desc: 'Zero clicks required. Machines infect each other while their owners sleep.',
      fx: { inf: 0.65, cable: 0.5, sec: 0.08 } },
    { id: 'supply1', tree: 'vec', pos: [3,4], name: 'Poisoned Package', glyph: '⛓', cost: 18, req: ['worm3', 'crack'],
      desc: 'A tiny open-source library maintained by one tired volunteer. Now it\'s yours.',
      fx: { cable: 0.8, global: 0.5, aff: { wealth: 0.35 } } },
    { id: 'supply2', tree: 'vec', pos: [4,4], name: 'Hijacked Update Server', glyph: '⛓²', cost: 28, req: ['supply1'],
      desc: 'Signed, trusted and auto-installed. Everyone\'s "Install Updates" button now works for you.',
      fx: { cable: 1.0, global: 1.0, sec: 0.1, aff: { wealth: 0.5 } } },

    // ---------------- EVASION ----------------
    { id: 'obf1', tree: 'eva', pos: [0,0], name: 'Code Obfuscation', glyph: '{}', cost: 8,
      desc: 'Variable names replaced with emoji. Analysts weep.',
      fx: { research: 0.08, heatMul: 0.05 } },
    { id: 'obf2', tree: 'eva', pos: [1,0], name: 'Custom Packer', glyph: '{}²', cost: 14, req: ['obf1'],
      desc: 'Compressed, encrypted, wrapped in another binary, wrapped in a PDF. Like a matryoshka of spite.',
      fx: { research: 0.1, sec: 0.05 } },
    { id: 'poly', tree: 'eva', pos: [2,0], name: 'Polymorphic Engine', glyph: '◈', cost: 24, req: ['obf2'],
      desc: 'Every copy is unique. Signature databases become very expensive scrapbooks.',
      fx: { research: 0.16, clean: 0.15 } },
    { id: 'aiself', tree: 'eva', pos: [3,0], name: 'Self-Rewriting AI', glyph: '◈²', cost: 32, req: ['poly'],
      desc: 'Rewrites its own code nightly. Has started leaving comments. They\'re passive-aggressive.',
      fx: { research: 0.18, heatMul: 0.08, sec: 0.05 } },
    { id: 'rk1', tree: 'eva', pos: [0,1], name: 'Process Hiding', glyph: '◌', cost: 10,
      desc: 'Shows up in Task Manager as "Windows Helper Service (Do Not Close)".',
      fx: { clean: 0.18 } },
    { id: 'rk2', tree: 'eva', pos: [1,1], name: 'Kernel Rootkit', glyph: '◍', cost: 18, req: ['rk1'],
      desc: 'Lives below the OS. The antivirus asks it for permission to scan.',
      fx: { clean: 0.25 } },
    { id: 'bootkit', tree: 'eva', pos: [2,1], name: 'UEFI Bootkit', glyph: '●', cost: 28, req: ['rk2'],
      desc: 'Survives reinstalling the OS, replacing the drive and mild exorcism.',
      fx: { clean: 0.3, research: 0.05 } },
    { id: 'sandbox', tree: 'eva', pos: [0,2], name: 'Sandbox Evasion', glyph: '⊡', cost: 9,
      desc: 'Plays dead when it detects a researcher\'s VM. Wakes up on real machines.',
      fx: { heatMul: 0.12 } },
    { id: 'antifor', tree: 'eva', pos: [1,2], name: 'Anti-Forensics', glyph: '⌫', cost: 15, req: ['sandbox'],
      desc: 'Wipes logs, fakes timestamps and frames a rival gang for good measure.',
      fx: { heatMul: 0.15, research: 0.06 } },
    { id: 'dga', tree: 'eva', pos: [2,2], name: 'Fast-Flux C2', glyph: '⟲', cost: 14, req: ['antifor'],
      desc: 'Command servers rotate through 50,000 domains a day. Takedowns become whack-a-mole.',
      fx: { clean: 0.12, research: 0.05 } },
    { id: 'lotl', tree: 'eva', pos: [3,2], name: 'Living off the Land', glyph: '⌘', cost: 18, req: ['dga'],
      desc: 'Uses only built-in admin tools. To defenders it looks exactly like IT doing its job (badly).',
      fx: { heatMul: 0.12, clean: 0.1 } },
    { id: 'legacy', tree: 'eva', pos: [0,3], name: 'Legacy OS Support', glyph: 'XP', cost: 6,
      desc: 'Runs flawlessly on that ATM still running a 2001 operating system.',
      fx: { aff: { lowsec: 0.35 } } },
    { id: 'xplat', tree: 'eva', pos: [1,3], name: 'Cross-Platform Build', glyph: '⧉', cost: 12, req: ['legacy'],
      desc: 'Windows, macOS, Linux, Android, smart TVs. "Works on my machine" — on every machine.',
      fx: { sec: 0.08, aff: { digital: 0.2 } } },
    { id: 'zeroday', tree: 'eva', pos: [2,3], name: 'Zero-Day Stockpile', glyph: '0d', cost: 22, req: ['xplat'],
      desc: 'A drawer full of unknown exploits, bought from a forum with a very bad UI.',
      fx: { sec: 0.14 } },
    { id: 'airgap1', tree: 'eva', pos: [3,3], name: 'Air-Gap Jumping', glyph: '⌁', cost: 20, req: ['zeroday', 'usb2'],
      desc: 'Crosses into isolated industrial networks via USB sticks and maintenance laptops. Unlocks critical infrastructure.',
      fx: { airgap: 0.5 } },
    { id: 'airgap2', tree: 'eva', pos: [4,3], name: 'Acoustic Exfiltration', glyph: '⌁²', cost: 26, req: ['airgap1'],
      desc: 'Talks to nearby machines through fan noise. Engineers report the servers "humming ominously".',
      fx: { airgap: 0.5, heatMul: 0.04 } },
    { id: 'killsw', tree: 'eva', pos: [0,4], name: 'Delete Kill Switch', glyph: '⏻', cost: 6,
      desc: 'Removes the debug kill-switch domain you hard-coded "temporarily" in week one.',
      fx: { killswitch: true } },
    { id: 'detbuild', tree: 'eva', pos: [1,4], name: 'Deterministic Build', glyph: '≡', cost: 10, req: ['killsw'],
      desc: 'Locks your code. No more random self-modifications in the wild.',
      fx: { lockMut: true } },

    // ---------------- PAYLOADS ----------------
    { id: 'popup', tree: 'pay', pos: [0,0], name: 'Pop-up Ads', glyph: '▣', cost: 3,
      desc: '"HOT SINGLES IN YOUR SUBNET." Annoying but mostly ignored.',
      fx: { heat: 0.5, inf: 0.05 } },
    { id: 'toolbar', tree: 'pay', pos: [1,0], name: 'Browser Toolbar', glyph: '▤', cost: 4, req: ['popup'],
      desc: 'Installs a search toolbar nobody asked for. Grandparents now have nine of them.',
      fx: { heat: 0.6, inf: 0.08 } },
    { id: 'miner', tree: 'pay', pos: [2,0], name: 'Crypto Miner', glyph: '₿', cost: 6, req: ['toolbar'],
      desc: 'Mines coins on infected CPUs. Laptops become hand warmers. Earns you BITS over time.',
      fx: { heat: 1.2, mine: 1 } },
    { id: 'meltdown', tree: 'pay', pos: [3,0], name: 'GPU Overclock', glyph: '♨', cost: 12, req: ['miner'],
      desc: 'Runs graphics cards at 140%. Earns more BITS and sometimes melts the machine.',
      fx: { heat: 2, mine: 1.5, dmg: 0.002 }, tags: ['destroy'] },
    { id: 'keylog', tree: 'pay', pos: [0,1], name: 'Keylogger', glyph: '⌨', cost: 5,
      desc: 'Records every keystroke. Mostly "lol", deleted tweets and one very long novel.',
      fx: { heat: 0.4, exfil: 0.6 } },
    { id: 'scraper', tree: 'pay', pos: [1,1], name: 'Screen Scraper', glyph: '⎚', cost: 8, req: ['keylog'],
      desc: 'Screenshots every 30 seconds. 80% of the data is spreadsheets, 20% is cat videos.',
      fx: { heat: 0.5, exfil: 1 } },
    { id: 'webcam', tree: 'pay', pos: [2,1], name: 'Webcam Access', glyph: '◎', cost: 10, req: ['scraper'],
      desc: 'Turns on cameras. Discovers the sticky-note-over-camera lobby is small but loud.',
      fx: { heat: 1, exfil: 1.4 } },
    { id: 'token', tree: 'pay', pos: [3,1], name: 'Cloud Token Theft', glyph: '⚿', cost: 14, req: ['scraper'],
      desc: 'Steals session tokens and walks into corporate clouds without a password.',
      fx: { heat: 0.6, exfil: 2.5, cable: 0.2 } },
    { id: 'bank', tree: 'pay', pos: [1,2], name: 'Banking Trojan', glyph: '$', cost: 12, req: ['keylog'],
      desc: 'Rewrites bank web pages on the fly. Damages finance infrastructure.',
      fx: { heat: 1.5, ransom: 0.4, infra: { finance: 0.6 } } },
    { id: 'market', tree: 'pay', pos: [2,2], name: 'Market Manipulation', glyph: '↯', cost: 20, req: ['bank'],
      desc: 'Fires a million fake sell orders. The index chart now looks like an ECG.',
      fx: { heat: 2.5, infra: { finance: 1.2 } } },
    { id: 'encrypt', tree: 'pay', pos: [0,3], name: 'Encrypt Files', glyph: '⚷', cost: 8,
      desc: 'Locks every file behind a ransom note in Comic Sans. Generates ransom income.',
      fx: { heat: 2.5, ransom: 1, dmg: 0.0015 } },
    { id: 'countdown', tree: 'pay', pos: [1,3], name: 'Countdown Timer', glyph: '⧗', cost: 10, req: ['encrypt'],
      desc: 'Adds a big red ticking clock. Pay before it hits zero. Panic is good for business.',
      fx: { heat: 1.5, ransom: 1 } },
    { id: 'double', tree: 'pay', pos: [2,3], name: 'Double Extortion', glyph: '⚷²', cost: 14, req: ['countdown', 'scraper'],
      desc: '"Pay us or we publish your browser history." Payment rates skyrocket.',
      fx: { heat: 2, ransom: 1.6, exfil: 0.5 } },
    { id: 'hospital', tree: 'pay', pos: [3,3], name: 'Hospital Lockout', glyph: '✚', cost: 16, req: ['double', 'amp'],
      desc: 'Locks patient record systems. Extremely loud. Governments get very motivated.',
      fx: { heat: 4, ransom: 0.8, infra: { health: 1.4 } } },
    { id: 'wipe', tree: 'pay', pos: [1,4], name: 'Disk Wiper', glyph: '⌀', cost: 18, req: ['encrypt'],
      desc: 'Overwrites drives with zeros. Infected devices go permanently offline.',
      fx: { heat: 3.5, dmg: 0.018 }, tags: ['destroy'] },
    { id: 'brick', tree: 'pay', pos: [2,4], name: 'Firmware Brick', glyph: '▩', cost: 26, req: ['wipe'],
      desc: 'Corrupts firmware. The device becomes an expensive doorstop.',
      fx: { heat: 4.5, dmg: 0.04 }, tags: ['destroy'] },
    { id: 'erase', tree: 'pay', pos: [3,4], name: 'rm -rf /*', glyph: '∅', cost: 38, req: ['brick'],
      desc: 'The classic. No confirmation prompt. No undo. No mercy.',
      fx: { heat: 6, dmg: 0.09 }, tags: ['destroy'] },
    { id: 'ddos', tree: 'pay', pos: [0,5], name: 'DDoS Module', glyph: '⇉', cost: 9,
      desc: 'Turns infected devices into a flood cannon. Damages telecom worldwide, scaled by botnet size.',
      fx: { heat: 1.2, ddos: 0.5, infra: { telecom: 0.2 } } },
    { id: 'amp', tree: 'pay', pos: [1,5], name: 'Reflection Amplification', glyph: '⇉²', cost: 16, req: ['ddos'],
      desc: 'Bounces traffic off misconfigured servers for 50× the punch.',
      fx: { heat: 2, ddos: 0.9, infra: { telecom: 0.4 } } },
    { id: 'transit', tree: 'pay', pos: [2,5], name: 'Traffic Light Disco', glyph: '⇄', cost: 14, req: ['amp', 'iot2'],
      desc: 'Every traffic light blinks in rhythm. Trains, metros and airports halt.',
      fx: { heat: 3, infra: { transport: 1.3 } } },
    { id: 'bgp', tree: 'pay', pos: [3,5], name: 'BGP Hijack', glyph: '⤳', cost: 22, req: ['amp'],
      desc: 'Tells the internet that all routes now pass through a toaster in your basement.',
      fx: { heat: 2.5, ddos: 0.8, infra: { telecom: 1 } } },
    { id: 'grid', tree: 'pay', pos: [0,6], name: 'Grid Sabotage', glyph: '⚡\uFE0E', cost: 14,
      desc: 'Trips substation breakers. Needs Air-Gap Jumping to reach most grids.',
      fx: { heat: 3, infra: { power: 1 } }, tags: ['grid'] },
    { id: 'cascade', tree: 'pay', pos: [1,6], name: 'Cascading Blackout', glyph: '⚡\uFE0E²', cost: 26, req: ['grid'],
      desc: 'Overloads one line after another until the whole grid falls like dominoes.',
      fx: { heat: 4.5, infra: { power: 2 } }, tags: ['grid'] },
    { id: 'scada', tree: 'pay', pos: [2,6], name: 'SCADA Tampering', glyph: '≋', cost: 22, req: ['grid'],
      desc: 'Takes over water plants and factory controllers. Dashboards now show Minesweeper.',
      fx: { heat: 4, infra: { water: 1.5, power: 0.3 } }, tags: ['grid'] }
  ];

  ZD.UP = {};
  ZD.UPGRADES.forEach(function (u) { ZD.UP[u.id] = u; });

  ZD.TREES = [
    { id: 'vec', name: 'VECTORS', sub: 'How it spreads' },
    { id: 'pay', name: 'PAYLOADS', sub: 'What it does' },
    { id: 'eva', name: 'EVASION', sub: 'How it hides' }
  ];

  // ---------------------------------------------------------------------------
  // MALWARE TYPES
  // ---------------------------------------------------------------------------
  ZD.TYPES = {
    worm: {
      name: 'Worm', glyph: '§', color: '#39ff88', diff: 1,
      tagline: 'Self-propagating, ubiquitous, unstoppable.',
      goal: 'Infect 90% of all unpatched devices on Earth at the same time.',
      traits: ['+Infectivity and land spread', 'Vectors cost 15% less', 'Bricked devices can\'t host you: brick more than 10% and you burn out'],
      base: { inf: 0.2, land: 0.3 }, start: [],
      mul: { infect: 1, heat: 1, research: 1, dmg: 1, ransom: 1 },
      costMul: { vec: 0.85 }
    },
    ransomware: {
      name: 'Ransomware', glyph: '⚷', color: '#ffb020', diff: 2,
      tagline: 'Lock it up. Name your price.',
      goal: 'Extort $120 billion in ransom payments.',
      traits: ['Starts with Encrypt Files', 'Ransom income ×1.5', 'Every $5B paid = +1 BIT', 'Notorious: heat ×1.15'],
      base: {}, start: ['encrypt'],
      mul: { infect: 1, heat: 1.15, research: 1, dmg: 1, ransom: 1.5 },
      costMul: {}
    },
    botnet: {
      name: 'Botnet', glyph: '⇉', color: '#34d6ff', diff: 2,
      tagline: 'A billion zombies, one command.',
      goal: 'Take Telecom below 10% in every region.',
      traits: ['Starts with DDoS Module', 'TARGET ability: aim the botnet at one region (×3 damage)', 'IoT upgrades cost 30% less'],
      base: { ddos: 0.3 }, start: ['ddos'],
      mul: { infect: 1, heat: 0.95, research: 1, dmg: 1, ransom: 1 },
      costMul: { iot: 0.7 }, ability: 'target'
    },
    wiper: {
      name: 'Wiper', glyph: '∅', color: '#ff2e4d', diff: 3,
      tagline: 'No ransom. No demands. Just zeros.',
      goal: 'Permanently brick 85% of all devices.',
      traits: ['Destructive payloads cost 25% less', 'Bricked devices stop spreading, so pace yourself', 'Patched devices can\'t be bricked: over 15% patched and you lose', 'Researchers work 15% faster'],
      base: {}, start: [],
      mul: { infect: 1, heat: 1, research: 1.15, dmg: 1.15, ransom: 1 },
      costMul: { destroy: 0.75 }
    },
    spyware: {
      name: 'Spyware', glyph: '◎', color: '#c77dff', diff: 2,
      tagline: 'See everything. Be nothing.',
      goal: 'Exfiltrate 600 petabytes of data.',
      traits: ['Heat ×0.5', 'Starts with Keylogger', 'Loud payloads (heat ≥ 2) cost 50% more'],
      base: { heatMul: 0.15 }, start: ['keylog'],
      mul: { infect: 1, heat: 0.5, research: 0.95, dmg: 1, ransom: 1, exfil: 1.2 },
      costMul: { loud: 1.5 }
    },
    blackout: {
      name: 'GridLock', glyph: '⚡\uFE0E', color: '#fff36b', diff: 3,
      tagline: 'Turn off the lights. All of them.',
      goal: 'Take the Power Grid below 10% in every region.',
      traits: ['Starts with Air-Gap Jumping', 'Grid payloads cost 20% less', '−20% infectivity (industrial targets are picky)'],
      base: {}, start: ['airgap1'],
      mul: { infect: 0.8, heat: 1, research: 1, dmg: 1, ransom: 1 },
      costMul: { grid: 0.8 }
    }
  };
  ZD.TYPE_ORDER = ['worm', 'ransomware', 'botnet', 'spyware', 'wiper', 'blackout'];

  ZD.DIFFS = {
    easy: { name: 'Unpatched', sub: 'Easy', desc: 'IT departments are a myth. Passwords are on sticky notes. Patches arrive "next quarter".',
      research: 0.6, heat: 0.7, deploy: 0.7, clean: 0.7, alert: 1.25, bits: 10, score: 1 },
    normal: { name: 'Standard', sub: 'Normal', desc: 'Defenders are competent but overworked. Somebody, somewhere, reads the logs.',
      research: 1, heat: 1, deploy: 1, clean: 1, alert: 1, bits: 6, score: 2 },
    hard: { name: 'Zero Trust', sub: 'Hard', desc: 'MFA on everything. Threat hunters with too much coffee. Cables get cut fast.',
      research: 1.35, heat: 1.25, deploy: 1.35, clean: 1.3, alert: 0.8, bits: 4, score: 3 }
  };

  // ---------------------------------------------------------------------------
  // HEADLINES (satire). {r} = region, {n} = malware name, {x} = number
  // ---------------------------------------------------------------------------
  ZD.NEWS = {
    filler: [
      'Study finds 87% of passwords are "password"; remaining 13% are "Password1"',
      'Local man updates printer drivers, describes experience as "spiritual"',
      'Smart toaster refuses to toast until firmware update is accepted',
      'Survey: "Remind me tomorrow" remains the world\'s most-clicked button',
      'Sticky note under keyboard voted most popular password manager for 12th year',
      'Employee completes annual security training in 4 seconds by speed-clicking "Next"',
      'Startup raises $40M to put a touchscreen on spoons',
      'Router last rebooted in 2014 declared protected heritage site',
      'Area dad insists he "doesn\'t need antivirus, he\'s careful"',
      'Security conference sells out; Wi-Fi password written on a whiteboard at the entrance',
      'Office worker enables macros "just to see what happens"',
      'Tech giant announces AI-powered blockchain cloud for pets',
      'Grandmothers forwarding chain emails at record pace, analysts say',
      'Influencer accidentally livestreams banking login, gains 200k followers',
      'Nation\'s IT departments ask if you\'ve tried turning it off and on again',
      'Smart fridge caught mining cryptocurrency; owner "honestly impressed"',
      'Company replaces entire security team with a motivational poster',
      'Man changes password from "hunter2" to "hunter3", feels unstoppable',
      'CAPTCHA now requires users to identify which squares contain existential dread',
      'Cyber-insurance premiums rise again; underwriters "just have a feeling"'
    ],
    firstInfect: [
      'Reports of sluggish PCs in {r}; IT blames "too many tabs"',
      'Users in {r} notice mysterious "{n}.exe" in Task Manager, choose to ignore it',
      '{r}: Café Wi-Fi now "basically a petri dish", say experts',
      'Unusual network traffic in {r} dismissed as "probably just Netflix"',
      'Helpdesks in {r} report surge in "my computer is acting weird" tickets'
    ],
    spread: [
      '"{n}" is now the most-searched term in {r}, just ahead of "is my laptop haunted"',
      'Millions in {r} discover their devices have been "a bit slow lately"',
      '{r} officials urge public "not to panic, and also not to click anything"',
      'Tech support scammers in {r} confused to find computers genuinely infected'
    ],
    noticed: [
      'Security researchers assign CVE-2027-{x} to "{n}", give it a logo and a website',
      'Antivirus vendors rush out "{n}" signatures; marketing team rushes out press release first',
      'Global CERTs issue joint alert on "{n}"; fax machines spring into action'
    ],
    alert: [
      null,
      '{r} issues cyber advisory: "please stop clicking stuff"',
      '{r} mandates emergency patching; millions finally click "Restart Now"',
      '{r} severs international links; citizens rediscover "outside"',
      '{r} switches off the internet. Productivity mysteriously up 40%'
    ],
    infra50: {
      power: 'Rolling blackouts across {r}; candle sales surge 900%',
      finance: 'ATMs across {r} dispense error messages instead of cash',
      telecom: 'Mobile networks in {r} degrade to "one bar, maybe"',
      health: 'Hospitals in {r} revert to clipboards and fax machines',
      transport: 'Traffic lights in {r} enter "disco mode"; commutes now 4 hours',
      water: 'Water plant dashboards in {r} now display Minesweeper'
    },
    infra10: {
      power: '{r} plunged into total darkness. Astronomers thrilled',
      finance: '{r} stock exchange halts trading after index displays "lol"',
      telecom: '{r} goes fully offline. Residents forced to talk to neighbours',
      health: 'Hospital systems across {r} locked; doctors using whiteboards and vibes',
      transport: '{r} rail network halted; departure boards display "insert coin"',
      water: 'Industrial controllers in {r} seized; factory robots form a union'
    },
    patch: {
      25: 'Patch for "{n}" 25% complete; QA team already dreading it',
      50: 'Developers pull all-nighters on "{n}" fix; pizza supply critical',
      75: 'Leaked memo: "{n}" patch "basically done, just needs testing (it won\'t be tested)"',
      100: 'EMERGENCY PATCH RELEASED. Billions click "Remind me tomorrow"'
    },
    ransom: 'Ransom payments hit ${x}B; crypto bros call it "mainstream adoption"',
    exfil: '{x} PB stolen so far. Most of it is screenshots of spreadsheets',
    killswitch: 'Bored researcher registers "{n}" kill-switch domain for $10.69, saves the internet (briefly)',
    deployProgress: 'Patch rollout continues; {x}% of devices now immune and smug',
    world: {
      1: '"{n}" confirmed on 1% of the world\'s devices; experts recommend "unplugging everything, maybe"',
      10: 'One in ten devices on Earth now running "{n}"; IT helpdesks stop answering phones',
      25: '"{n}" infects a quarter of all devices; tech-support hold music reaches 11 hours',
      50: 'Half the planet\'s devices compromised. "{n}" now trending in every language',
      75: '"{n}" on three in four devices. Remaining users "mostly have flip phones"'
    },
    bricked: 'One in ten devices permanently bricked by "{n}". E-waste mountains visible from space',
    mutation: 'Analysts baffled as "{n}" sprouts new capability "{x}" in the wild'
  };

  ZD.NAME_A = ['Moist', 'Crimson', 'Turbo', 'Sneaky', 'Quantum', 'Velvet', 'Feral', 'Lazy', 'Cursed', 'Glitter', 'Midnight', 'Spicy', 'Polite', 'Nyan', 'Hungry', 'Silent', 'Bitter', 'Neon', 'Grumpy', 'Rusty'];
  ZD.NAME_B = ['Panda', 'Locker', 'Worm', 'Goose', 'Byte', 'Kraken', 'Toaster', 'Pickle', 'Hydra', 'Gremlin', 'Badger', 'Sloth', 'Phantom', 'Noodle', 'Wasp', 'Lemur', 'Moth', 'Yeti', 'Llama', 'Raccoon'];
})(window.ZD);
