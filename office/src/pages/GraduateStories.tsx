import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from './ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { useTranslation } from 'react-i18next';

interface GraduateStory {
  id: string;
  name: string;
  role: string;
  quote: string;
  image: string;
  tag: string;
}

const storyImages = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=1000&auto=format&fit=crop',
];

const fallbackStories: GraduateStory[] = [
  {
    id: '1',
    name: '尹丽莎·弗瑞',
    role: '软件工程师',
    quote: '这门课程让我对未来充满信心，尤其是人工智能日益成为我们工作和日常生活重要组成部分的情况下。',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop',
    tag: '智能体人工智能毕业生',
  },
  {
    id: '2',
    name: '费德里科·马蒂尼',
    role: '人工智能工程经理兼技术负责人',
    quote: 'WCU 帮助我拓展了视野，并让我接受了智能体人工智能方法。我现在领导的数字创新项目融合了传统人工智能和新一代人工智能。',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1000&auto=format&fit=crop',
    tag: '智能体人工智能毕业生',
  },
  {
    id: '3',
    name: '托比亚斯·弗雷',
    role: '数字工程师',
    quote: '这对我职业发展来说确实是一个彻底的改变……课程弥合了理论与实践应用之间的鸿沟。',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=1000&auto=format&fit=crop',
    tag: '智能体人工智能毕业生',
  },
  {
    id: '4',
    name: '萨蒂亚吉特·奥维利尔',
    role: '高级分析师 - 数据与人工智能',
    quote: '这些项目能让你迅速上手，而且实施起来也很有趣。',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1000&auto=format&fit=crop',
    tag: '智能体人工智能毕业生',
  },
  {
    id: '5',
    name: '贾奈·哈里斯',
    role: '技术学生',
    quote: 'WCU 为我提供了技能和成长支持，最重要的是，它转变了我的思维方式，并为我的生活和事业带来了真正的动力。',
    image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=1000&auto=format&fit=crop',
    tag: '智能体人工智能测试版',
  },
];

export function GraduateStories() {
  const { t } = useTranslation();
  const localized = t('home.graduateStories.stories', { returnObjects: true }) as Array<Omit<GraduateStory, 'image'>>;
  const stories = (localized.length ? localized : fallbackStories).map((item, index) => ({
    ...item,
    image: storyImages[index] ?? storyImages[0],
  }));

  return (
    <section className="w-full py-12 bg-background">
      <div className="container mx-auto px-4">
        <Carousel
          opts={{
            align: 'start',
            loop: true,
          }}
          plugins={[
            Autoplay({
              delay: 3000,
            }),
          ]}
          className="w-full relative"
        >
          <CarouselContent className="-ml-4">
            {stories.map((story) => (
              <CarouselItem key={story.id} className="pl-4 md:basis-1/2 lg:basis-1/4">
                <div className="relative h-[500px] w-full overflow-hidden rounded-xl group cursor-pointer">
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <img
                      src={story.image}
                      alt={story.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                  {/* Content */}
                  <div className="absolute inset-0 flex flex-col justify-between p-6 text-white">
                    {/* Top Tag */}
                    <div className="border-l-2 border-white/50 pl-3">
                      <p className="text-sm font-medium tracking-wide text-white/90">
                        {story.tag}
                      </p>
                    </div>

                    {/* Bottom Content */}
                    <div className="space-y-6">
                        <div>
                        <h3 className="text-xl font-bold">{story.name}</h3>
                        <p className="text-sm text-white/80 mt-1">{story.role}</p>
                      </div>
                      <p className="text-lg font-medium leading-relaxed text-white/95 line-clamp-4">
                        "{story.quote}"
                      </p>
                    
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          
          {/* Edge Blur Effects */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[15%] bg-gradient-to-r from-background to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-[15%] bg-gradient-to-l from-background to-transparent z-10" />

          <div className="hidden md:block">
            <CarouselPrevious className="-left-12" />
            <CarouselNext className="-right-12" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}
