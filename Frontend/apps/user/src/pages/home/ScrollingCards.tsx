import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pause, Play } from '@phosphor-icons/react';
import { ActionIcon } from '@mantine/core';

export function ScrollingCards() {
  const navigate = useNavigate();
  const [isPaused, setIsPaused] = useState(false);
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const rightColumnRef = useRef<HTMLDivElement>(null);

  const leftCards = [
    {
      id: 1,
      title: '企业管理',
      tag: '核心管理',
      image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=600&h=400&fit=crop',
      gradient: 'from-blue-600/40 to-indigo-600/40',
      height: 260,
      instructor: '约翰·科特',
      topic: '现代管理体系',
      description: '掌握现代企业管理核心体系，提升组织效能与竞争力。',
      duration: '3小时45分钟',
      lessonCount: 15,
      rating: 4.8,
      price: '¥899'
    },
    {
      id: 2,
      title: '领导力',
      tag: '核心管理',
      image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&h=400&fit=crop',
      gradient: 'from-purple-600/40 to-pink-600/40',
      height: 300,
      instructor: '丹尼尔·戈尔曼',
      topic: '团队赋能',
      description: '激发团队潜能，培养卓越的领导艺术与情商。',
      duration: '4小时',
      lessonCount: 18,
      rating: 4.9,
      price: '¥999'
    },
    {
      id: 3,
      title: '组织行为',
      tag: '核心管理',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&h=400&fit=crop',
      gradient: 'from-cyan-600/40 to-blue-600/40',
      height: 240,
      instructor: '斯蒂芬·罗宾斯',
      topic: '团队协作',
      description: '深入理解组织动力学，优化团队协作与沟通效率。',
      duration: '3小时20分钟',
      lessonCount: 14,
      rating: 4.7,
      price: '¥899'
    },
    {
      id: 4,
      title: '战略管理',
      tag: '战略规划',
      image: 'https://cdn.pixabay.com/photo/2015/12/07/10/42/chess-1080533_640.jpg',
      gradient: 'from-amber-600/40 to-orange-600/40',
      height: 320,
      instructor: '迈克尔·波特',
      topic: '竞争优势',
      description: '制定制胜战略，构建企业核心竞争力与护城河。',
      duration: '5小时',
      lessonCount: 20,
      rating: 5.0,
      price: '¥1299'
    },
    {
      id: 5,
      title: '数字经济',
      tag: '前沿趋势',
      image: 'https://cdn.pixabay.com/photo/2016/10/09/19/19/coins-1726618_640.jpg',
      gradient: 'from-violet-600/40 to-fuchsia-600/40',
      height: 280,
      instructor: '唐·泰普斯科特',
      topic: '数字化转型',
      description: '洞悉数字经济时代商业逻辑，把握企业转型机遇。',
      duration: '3小时30分钟',
      lessonCount: 16,
      rating: 4.8,
      price: '¥1099'
    },
    {
      id: 6,
      title: 'AI 与商业',
      tag: '科技赋能',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop',
      gradient: 'from-emerald-600/40 to-teal-600/40',
      height: 290,
      instructor: '吴恩达',
      topic: '人工智能',
      description: '人工智能赋能商业创新，重塑产业格局与商业模式。',
      duration: '4小时15分钟',
      lessonCount: 18,
      rating: 4.9,
      price: '¥1199'
    },
    {
      id: 7,
      title: '供应链管理',
      tag: '运营管理',
      image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&h=400&fit=crop',
      gradient: 'from-slate-600/40 to-gray-600/40',
      height: 250,
      instructor: '马丁·克里斯托弗',
      topic: '敏捷供应链',
      description: '打造敏捷供应链，提升企业运营效率与抗风险能力。',
      duration: '3小时',
      lessonCount: 12,
      rating: 4.7,
      price: '¥999'
    }
  ];

  const rightCards = [
    {
      id: 8,
      title: 'ESG',
      tag: '可持续发展',
      image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&h=400&fit=crop',
      gradient: 'from-green-600/40 to-emerald-600/40',
      height: 280,
      instructor: '乔治·塞拉费姆',
      topic: '企业责任',
      description: '环境、社会与治理，构建企业长期价值与社会责任。',
      duration: '3小时15分钟',
      lessonCount: 13,
      rating: 4.8,
      price: '¥1099'
    },
    {
      id: 9,
      title: '可持续发展',
      tag: '绿色未来',
      image: 'https://cdn.pixabay.com/photo/2019/03/30/19/31/hands-4091879_640.jpg',
      gradient: 'from-teal-600/40 to-cyan-600/40',
      height: 310,
      instructor: '杰弗里·萨克斯',
      topic: '绿色增长',
      description: '探索商业与环境共生之道，实现可持续增长目标。',
      duration: '3小时45分钟',
      lessonCount: 15,
      rating: 4.9,
      price: '¥1199'
    },
    {
      id: 10,
      title: '绿色产业',
      tag: '产业趋势',
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&h=400&fit=crop',
      gradient: 'from-lime-600/40 to-green-600/40',
      height: 260,
      instructor: '杰里米·里夫金',
      topic: '新经济',
      description: '把握绿色经济脉搏，布局未来产业新赛道。',
      duration: '3小时',
      lessonCount: 12,
      rating: 4.7,
      price: '¥999'
    },
    {
      id: 11,
      title: '创业管理',
      tag: '创新创业',
      image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&h=400&fit=crop',
      gradient: 'from-red-600/40 to-orange-600/40',
      height: 300,
      instructor: '埃里克·莱斯',
      topic: '精益创业',
      description: '从精益创业到规模化扩张，全方位创业指导。',
      duration: '4小时30分钟',
      lessonCount: 20,
      rating: 4.9,
      price: '¥1299'
    },
    {
      id: 12,
      title: '创新体系',
      tag: '企业创新',
      image: 'https://cdn.pixabay.com/photo/2014/12/08/21/25/business-561387_640.jpg',
      gradient: 'from-indigo-600/40 to-violet-600/40',
      height: 270,
      instructor: '克莱顿·克里斯坦森',
      topic: '颠覆式创新',
      description: '构建企业创新生态，突破增长瓶颈，实现持续创新。',
      duration: '3小时40分钟',
      lessonCount: 16,
      rating: 4.8,
      price: '¥1199'
    },
    {
      id: 13,
      title: '企业大学建设',
      tag: '人才发展',
      image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&h=400&fit=crop',
      gradient: 'from-blue-600/40 to-sky-600/40',
      height: 320,
      instructor: '珍妮·梅斯特',
      topic: '组织学习',
      description: '打造学习型组织，构建一流企业大学与人才培养体系。',
      duration: '5小时',
      lessonCount: 22,
      rating: 5.0,
      price: '¥1499'
    }
  ];

  // 复制卡片以实现无限滚动
  const duplicatedLeftCards = [...leftCards, ...leftCards, ...leftCards];
  const duplicatedRightCards = [...rightCards, ...rightCards, ...rightCards];

  useEffect(() => {
    const leftContainer = leftColumnRef.current;
    const rightContainer = rightColumnRef.current;
    if (!leftContainer || !rightContainer || isPaused) return;

    let animationFrameId: number;
    let lastTimestamp = 0;
    const scrollSpeed = 0.1; // 调慢滚动速度，每毫秒滚动的像素数

    const animate = (timestamp: number) => {
      if (!lastTimestamp) lastTimestamp = timestamp;
      const delta = timestamp - lastTimestamp;
      lastTimestamp = timestamp;

      if (leftContainer && rightContainer) {
        // 左列向上滚动
        leftContainer.scrollTop += scrollSpeed * delta;
        // 右列也向上滚动（同方向）
        rightContainer.scrollTop += scrollSpeed * delta;

        // 左列：当滚动到第一组卡片的末尾时，重置到开始位置
        const leftCardHeight = leftContainer.scrollHeight / 3;
        if (leftContainer.scrollTop >= leftCardHeight) {
          leftContainer.scrollTop = leftContainer.scrollTop - leftCardHeight;
        }

        // 右列：当滚动到第一组卡片的末尾时，重置到开始位置
        const rightCardHeight = rightContainer.scrollHeight / 3;
        if (rightContainer.scrollTop >= rightCardHeight) {
          rightContainer.scrollTop = rightContainer.scrollTop - rightCardHeight;
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isPaused]);

  // 初始化滚动位置
  useEffect(() => {
    if (leftColumnRef.current) {
      leftColumnRef.current.scrollTop = 0;
    }
    if (rightColumnRef.current) {
      // 右列从中间开始，创造视觉差异
      const rightCardHeight = rightColumnRef.current.scrollHeight / 3;
      rightColumnRef.current.scrollTop = rightCardHeight * 0.5;
    }
  }, []);

  const renderCard = (card: any, index: number) => (
    <div
      key={`${card.id}-${index}`}
      className="group relative rounded-2xl overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl mb-3"
      style={{ height: `${card.height}px` }}
      onClick={() => navigate(`/course/${card.id}`, { state: { course: card } })}
    >
      {/* 背景图片 */}
      <img
        src={card.image}
        alt={card.title}
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* 渐变遮罩 */}
      <div className={`absolute inset-0 bg-linear-to-t ${card.gradient} to-black/60`}></div>


      {/* 内容 */}
      <div className="relative h-full flex flex-col justify-between p-4">
        <div className="flex justify-end">
          <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-white text-xs border border-white/30">
            {card.tag}
          </span>
        </div>

        <div>
          <h3 className="text-white text-2xl tracking-tight leading-tight whitespace-pre-line font-bold">
            {card.title}
          </h3>
        </div>
      </div>

      {/* 悬停效果 */}
      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-all duration-300"></div>
    </div>
  );

  return (
    <div className="relative h-full">
      <div className="grid grid-cols-2 gap-4 h-full">
        {/* 左列 */}
        <div
          ref={leftColumnRef}
          className="overflow-hidden scrollbar-hide"
          style={{ scrollBehavior: 'auto' }}
        >
          <div className="p-1">
            {duplicatedLeftCards.map((card, index) => renderCard(card, index))}
          </div>
        </div>

        {/* 右列 */}
        <div
          ref={rightColumnRef}
          className="overflow-hidden scrollbar-hide"
          style={{ scrollBehavior: 'auto' }}
        >
          <div className="p-1">
            {duplicatedRightCards.map((card, index) => renderCard(card, index))}
          </div>
        </div>
      </div>

      {/* 顶部渐变遮罩 */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-linear-to-b from-slate-50 to-transparent pointer-events-none z-10"></div>

      {/* 底部渐变遮罩 */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-slate-50 to-transparent pointer-events-none z-10"></div>


      {/* 暂停/播放按钮 */}
      <ActionIcon
        onClick={() => setIsPaused(!isPaused)}
        className="absolute bottom-12 left-9/10 -translate-x-1/2 w-10! h-10! bg-white/90 backdrop-blur-md hover:bg-white rounded-xl! shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 z-20 border border-slate-200"
        variant="transparent"
        aria-label={isPaused ? 'Play' : 'Pause'}
      >
        {isPaused ? (
          <Play className="w-5 h-5 text-slate-800 ml-0.5" />
        ) : (
          <Pause className="w-5 h-5 text-slate-800" />
        )}
      </ActionIcon>
    </div>
  );
}
