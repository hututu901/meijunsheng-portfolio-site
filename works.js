// 每个分类预留五张封面。cover 填图片路径，src 填作品文件路径，text 可填提示词正文。
// 例：{title:'作品名称', cover:'作品/封面.jpg', src:'作品/视频.mp4', text:''}
window.PORTFOLIO = {
  image: Array.from({length:5},()=>({title:'',cover:'',src:'',text:''})),
  video: Array.from({length:5},()=>({title:'',cover:'',src:'',text:''})),
  text: Array.from({length:5},()=>({title:'',cover:'',src:'',text:''}))
};
