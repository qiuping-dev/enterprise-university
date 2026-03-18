import { Text, SimpleGrid, Anchor, Paper } from '@mantine/core';

export function CategoryMenu() {
  const sections = [
    {
      title: 'Browse by topic',
      items: [
        'Artificial intelligence',
        'Computer science',
        'Data analysis',
        'Finance',
        'Leadership',
        'View all topics'
      ]
    },
    {
      title: 'Earn a certificate',
      items: [
        'Artificial intelligence',
        'Business & management',
        'Data analysis & statistics',
        'Project management',
        'Finance',
        'View all certificate programs'
      ]
    },
    {
      title: 'Earn a degree',
      items: [
        'Bachelor\'s programs',
        'Master\'s programs',
        'Doctorate programs',
      ],
      subSection: {
        title: 'Popular',
        items: [
          'Online MBA',
          'AI master\'s',
          'Healthcare master\'s',
          'Computer science master\'s',
          'Computer & data science bachelor\'s'
        ]
      }
    },
    {
      title: 'Browse by educator',
      items: [
        'Harvard University',
        'MIT',
        'London School of Economics',
        'Google',
        'IBM',
        'Microsoft',
        'View all educators'
      ]
    },
    {
      title: 'Explore career resources',
      items: [
        'Software developer',
        'Social media manager',
        'AI engineer',
        'Data scientist',
        'Cybersecurity analyst',
        'View all careers'
      ]
    }
  ];

  return (
    <Paper 
      shadow="md" 
      p="xl" 
      radius="md" 
      className="absolute z-50 left-0 right-0 mt-2 bg-white border border-slate-100"
    >
      <SimpleGrid cols={5} spacing="xl" verticalSpacing="xl">
        {sections.map((section, index) => (
          <div key={index}>
            <Text className="font-bold text-slate-900 mb-4 text-sm">{section.title}</Text>
            <div className="flex flex-col gap-2">
              {section.items.map((item, idx) => (
                <Anchor 
                  key={idx} 
                  href="#" 
                  className={`text-sm hover:text-indigo-600 transition-colors ${
                    item.startsWith('View all') ? 'font-medium text-indigo-600 mt-2 underline' : 'text-slate-600 no-underline'
                  }`}
                >
                  {item}
                </Anchor>
              ))}
              
              {section.subSection && (
                <div className="mt-6">
                  <Text className="font-bold text-slate-900 mb-3 text-xs uppercase tracking-wider">
                    {section.subSection.title}
                  </Text>
                  <div className="flex flex-col gap-2">
                    {section.subSection.items.map((item, idx) => (
                      <Anchor 
                        key={idx} 
                        href="#" 
                        className="text-slate-600 text-sm hover:text-indigo-600 transition-colors no-underline"
                      >
                        {item}
                      </Anchor>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </SimpleGrid>
    </Paper>
  );
}

