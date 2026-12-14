// Independent sample content. A key here identifies a blog section, never a renderer.
export const topics={
  none:['纯画面'],
  about:['关于我','橘子','Torii Lens','<p>我会一直在这里。</p><p>这里收着我写过的程序、做过的实验，<br>还有一些关于图像和声音的笔记。</p>'],
  timeline:['时间轴','2026','最近三篇','<ol><li><time>12.13</time>给「橘子」安个家</li><li><time>11.14</time>我的 AI 生图实践与思考</li><li><time>10.13</time>从本地开发到生产发布</li></ol>'],
  categories:['分类','橘子切片','12 类','<p class="chips"><span>技术<sup>18</sup></span><span>工具<sup>05</sup></span><span>生活<sup>05</sup></span><span>规划<sup>05</sup></span></p>'],
  tags:['标签','信号源','TAG / 06','<p class="tags"><span>Java<sup>06</sup></span><span>Git<sup>05</sup></span><span>AI<sup>05</sup></span><span>学习规划<sup>04</sup></span><span>Hexo<sup>03</sup></span><span>部署<sup>03</sup></span></p>'],
  friends:['友链','远方来信','04 封','<p class="friends"><b>Hexo</b> <i>✳</i> YouTube <i>✳</i> Weibo <i>✳</i> Twitter</p>']
}
export function letter(el,key,section){
  el.className='imprint '+key
  el.hidden=section==='none'
  const [topic,title,sub,detail]=topics[section]
  el.innerHTML=el.hidden?'':'<div class="inkwell"><small>'+topic+'</small><h2>'+title+' <i>'+sub+'</i></h2>'+detail+'</div>'
}