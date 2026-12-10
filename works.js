// Covers and works are paired by their source file numbers.
window.PORTFOLIO = {
  "image": [
    {
      "title": "美食海报",
      "description": "围绕菜品卖点与食欲氛围构建画面，完成适合社交媒体传播的美食视觉海报。",
      "cover": "assets/works/image-1-cover.jpg",
      "src": "assets/works/image-1.jpg"
    },
    {
      "title": "角色设计",
      "description": "从人物外形、服装与气质出发，建立统一且可延展的角色视觉设定。",
      "cover": "assets/works/image-2-cover.jpg",
      "src": "assets/works/image-2-cover.jpg"
    },
    {
      "title": "保温杯电商详情图",
      "description": "提炼保温杯的材质、结构与使用场景，组织卖点信息和细节展示，形成完整的电商视觉表达。",
      "cover": "assets/works/image-3-cover.png",
      "src": "assets/works/image-3.png"
    },
    {
      "title": "保温杯电商详情图",
      "description": "围绕产品功能、材质质感与生活方式场景，制作清晰易读的电商详情画面。",
      "cover": "assets/works/image-4-cover.png",
      "src": "assets/works/image-4.png"
    },
    {
      "title": "电商详情图 05",
      "description": "以产品展示、场景构图和信息层级为核心，完成一组可用于商品介绍的电商视觉画面。",
      "cover": "assets/works/image-5-cover.png",
      "src": "assets/works/image-5.jpg"
    }
  ],
  "video": [
    {
      "title": "儿童换装视频",
      "description": "以轻快的换装节奏呈现儿童角色变化，突出人物动作、服装变化与画面连续性。",
      "cover": "assets/works/video-1-cover.jpg",
      "src": "assets/works/video-1.mp4"
    },
    {
      "title": "旅游换装视频",
      "description": "结合旅行场景与服装变化，完成具有移动感和目的地氛围的短视频表达。",
      "cover": "assets/works/video-2-cover.jpg",
      "src": "assets/works/video-2.mp4"
    },
    {
      "title": "古装带货视频",
      "description": "将古装人物、产品展示与带货节奏结合，强化角色表达和商品信息传递。",
      "cover": "assets/works/video-3-cover.png",
      "src": "assets/works/video-3.mp4"
    },
    {
      "title": "婚纱微电影",
      "description": "通过人物关系、镜头调度与光影氛围，完成具有情绪推进的婚纱微电影片段。",
      "cover": "assets/works/video-4-cover.jpg",
      "src": "assets/works/video-4.mp4"
    },
    {
      "title": "课程推广视频",
      "description": "围绕课程价值与观看路径组织画面，让信息在短时间内清晰、自然地传达给目标用户。",
      "cover": "assets/works/video-5-cover.jpg",
      "src": "assets/works/video-5.mp4"
    }
  ],
  "text": [
    {
      "title": "保温杯双语生图提示词",
      "cover": "assets/works/prompt-1-cover.png",
      "src": "assets/works/prompt-1.txt"
    },
    {
      "title": "冰点脱毛仪双语生图提示词",
      "cover": "assets/works/prompt-2-cover.png",
      "src": "assets/works/prompt-2.txt"
    },
    {
      "title": "偏光墨镜双语生图提示词",
      "cover": "assets/works/prompt-3-cover.png",
      "src": "assets/works/prompt-3.txt"
    },
    {
      "title": "料理机双语生图提示词",
      "cover": "assets/works/prompt-4-cover.png",
      "src": "assets/works/prompt-4.txt"
    },
    {
      "title": "瑜伽垫双语生图提示词",
      "cover": "assets/works/prompt-5-cover.png",
      "src": "assets/works/prompt-5.txt"
    }
  ]
};

// 展示顺序采用倒序：最新录入的第 5 个作品优先展示。
Object.keys(window.PORTFOLIO).forEach(type => window.PORTFOLIO[type].reverse());
