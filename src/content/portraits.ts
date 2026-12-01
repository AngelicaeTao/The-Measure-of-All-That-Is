export type Portrait = {
  id: string;
  name: string;
  years: string;
  field: string;
  line: string;
  src: string;
  source: string;
};

export const PORTRAITS: Portrait[] = [
  {
    id: 'confucius',
    name: '孔子',
    years: '前 551 – 前 479',
    field: '思想家',
    line: '他把人与人的秩序，写进了一句话里。',
    src: '/portraits/confucius.jpg',
    source:
      'https://commons.wikimedia.org/wiki/File:Confucius_-_Project_Gutenberg_eText_15250.jpg',
  },
  {
    id: 'socrates',
    name: '苏格拉底',
    years: '前 470 – 前 399',
    field: '哲学家',
    line: '他一生只做一件事：追问。',
    src: '/portraits/socrates.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Socrates.png',
  },
  {
    id: 'archimedes',
    name: '阿基米德',
    years: '前 287 – 前 212',
    field: '数学家',
    line: '他在沙地上画出杠杆与圆。',
    src: '/portraits/archimedes.jpg',
    source:
      'https://commons.wikimedia.org/wiki/File:Archimedes_(Idealportrait).jpg',
  },
  {
    id: 'hippocrates',
    name: '希波克拉底',
    years: '前 460 – 前 370',
    field: '医学家',
    line: '他把疾病从神意手里拿了回来。',
    src: '/portraits/hippocrates.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Hippocrates.jpg',
  },
  {
    id: 'leonardo',
    name: '达芬奇',
    years: '1452 – 1519',
    field: '艺术家 · 发明家',
    line: '他同时解剖身体与想象。',
    src: '/portraits/leonardo.jpg',
    source:
      'https://commons.wikimedia.org/wiki/File:Leonardo_da_Vinci_-_Self-Portrait_-_WGA12798.jpg',
  },
  {
    id: 'copernicus',
    name: '哥白尼',
    years: '1473 – 1543',
    field: '天文学家',
    line: '他把地球从宇宙的中心挪开。',
    src: '/portraits/copernicus.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Nikolaus_Kopernikus.jpg',
  },
  {
    id: 'galileo',
    name: '伽利略',
    years: '1564 – 1642',
    field: '物理学家',
    line: '他把望远镜对准了天空。',
    src: '/portraits/galileo.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Galileo.arp.300pix.jpg',
  },
  {
    id: 'newton',
    name: '牛顿',
    years: '1643 – 1727',
    field: '物理学家',
    line: '他用一条定律统摄了苹果与月亮。',
    src: '/portraits/newton.jpg',
    source:
      'https://commons.wikimedia.org/wiki/File:GodfreyKneller-IsaacNewton-1689.jpg',
  },
  {
    id: 'darwin',
    name: '达尔文',
    years: '1809 – 1882',
    field: '生物学家',
    line: '他让时间成为生命的作者。',
    src: '/portraits/darwin.jpg',
    source:
      'https://commons.wikimedia.org/wiki/File:Charles_Darwin_seated_crop.jpg',
  },
  {
    id: 'curie',
    name: '居里夫人',
    years: '1867 – 1934',
    field: '物理学家 · 化学家',
    line: '她在黑暗里看见了发光的元素。',
    src: '/portraits/curie.jpg',
    source:
      'https://commons.wikimedia.org/wiki/File:Marie_Curie_c._1920s.jpg',
  },
  {
    id: 'einstein',
    name: '爱因斯坦',
    years: '1879 – 1955',
    field: '物理学家',
    line: '他重新定义了时间与空间。',
    src: '/portraits/einstein.jpg',
    source:
      'https://commons.wikimedia.org/wiki/File:Einstein_1921_by_F_Schmutzer_-_restoration.jpg',
  },
  {
    id: 'quyuan',
    name: '屈原',
    years: '约前 340 – 前 278',
    field: '诗人',
    line: '他把追问写进了诗里。',
    src: '/portraits/quyuan.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:Qu_Yuan.jpg',
  },
];
