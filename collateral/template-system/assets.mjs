import {gallerySkins} from './gallery.mjs';
import {photoSceneAssets} from './photo-scene-assets.mjs';
const photos='../creative-review/photography/output/creative-refresh-20260905/creative-refresh/shared-input/';
const provenance='../creative-review/photography/README.md';
export const assets=[
  ...photoSceneAssets,
  {id:'room-for-the-rest',name:'Room for the rest · 4K portrait',type:'raster',role:'photography',slot:'hero',src:'../campaign-concepts/photography/output/campaign-round-4-20260905/creative-campaign/shared-input/room-for-the-rest/attempt-1/candidate-1-image-1.jpg',alt:'Two adult friends on a warmly lit resort terrace, with dark architecture above them.',focalPoint:[50,50],width:3712,height:4608,origin:'AI-generated · Gemini 3 Pro Image · 4K',provenance:'../campaign-concepts/README.md',prompt:'../campaign-concepts/photography/round-4-request.json'},
  {id:'evening-pause',name:'Evening pause · portrait',type:'raster',role:'photography',slot:'hero',src:'../campaign-concepts/photography/output/campaign-portrait-20260905/creative-campaign/shared-input/evening-pause/attempt-1/candidate-1-image-1.jpg',alt:'Two adult friends talking as they walk through a resort lobby at blue hour.',focalPoint:[50,50],width:1856,height:2304,origin:'AI-generated · Gemini 3 Pro Image',provenance:'../campaign-concepts/README.md',prompt:'../campaign-concepts/photography/request.json'},
  {id:'casino-conversation',name:'Casino conversation',type:'raster',role:'photography',slot:'hero',src:photos+'casino-conversation/attempt-1/candidate-1-image-1.jpg',alt:'Three adult friends talking in a warmly lit casino lounge.',focalPoint:[50,23],width:2400,height:1792,origin:'AI-generated · Gemini 3 Pro Image',provenance,prompt:'../creative-review/photography/requests/casino-conversation.json'},
  {id:'cafe-plan',name:'Café conversation',type:'raster',role:'photography',slot:'hero',src:photos+'cafe-plan/attempt-1/candidate-1-image-1.jpg',alt:'Adult friends talking together at a café table in daylight.',focalPoint:[50,40],width:2400,height:1792,origin:'AI-generated · Gemini 3 Pro Image',provenance,prompt:'../creative-review/photography/requests/cafe-plan.json'},
  {id:'pause-window',name:'The pause window',type:'svg',slot:'hero',src:'assets/pause-window.svg',alt:'An open arch and a clock face with a pause symbol.',origin:'Programmatic SVG · inherits skin colors'},
  {id:'budget-bars',name:'Budget bars',type:'svg',slot:'plan',src:'assets/budget-bars.svg',alt:'',origin:'Programmatic SVG · decorative planning motif'},
  {id:'budget-dots',name:'Budget dots',type:'svg',slot:'plan',src:'assets/budget-dots.svg',alt:'',origin:'Programmatic SVG · decorative planning motif'}
];
export const skins=[
  {id:'playbook',name:'Playbook',description:'Your main brand configuration',color:'#047857'},
  {id:'atelier',name:'Atelier',description:'Paper, brass, editorial serif',color:'#79643E'},
  {id:'club',name:'Social Club',description:'Forest, cream, warm hospitality',color:'#173C35'},
  {id:'arcade',name:'Arcade',description:'Cobalt, coral, playful geometry',color:'#273DCB'},
  {id:'circuit',name:'Circuit',description:'Midnight, lime, digital precision',color:'#19162B'},
  {id:'quiet',name:'Quiet',description:'Lilac and familiar typography',color:'#493578'},
  {id:'warm',name:'Warm',description:'Warm paper and soft greens',color:'#284E3E'},
  ...gallerySkins
];
