export const projectCategories = [
  'Living Room',
  'Bedroom',
  'Kitchen',
  'Office',
  'Workshop',
  'Factory',
  'Exterior Painting',
  'Commercial',
  'Residential',
  'Fabrication',
] as const

export type ProjectCategory = typeof projectCategories[number]

export type Project = {
  title: string
  category: ProjectCategory
  image: string
  alt: string
  description: string
}

export const projects: Project[] = [
  { title: 'Modern living interior', category: 'Living Room', image: '/images/living-room-design.webp', alt: 'Modern living room with a custom TV unit', description: 'A warm living-room concept with integrated storage and layered lighting.' },
  { title: 'Premium bedroom', category: 'Bedroom', image: '/images/bedroom-design.webp', alt: 'Contemporary bedroom with a padded headboard', description: 'A calm bedroom concept centered on soft finishes and considered lighting.' },
  { title: 'Modular kitchen', category: 'Kitchen', image: '/images/modular-kitchen.webp', alt: 'Modular kitchen with an island counter and integrated storage', description: 'A practical kitchen concept with generous preparation and storage space.' },
  { title: 'Office workspace', category: 'Office', image: '/images/office-interior.webp', alt: 'Contemporary interior foyer with lounge seating', description: 'An interior planning reference for a welcoming shared workspace.' },
  { title: 'Workshop craftsmanship', category: 'Workshop', image: '/images/fabrication-workshop.webp', alt: 'Machinery inside a manufacturing workshop', description: 'A workshop image from the supplied reference brochure.' },
  { title: 'Factory workspace', category: 'Factory', image: '/images/project-office-workspace.webp', alt: 'Factory workspace from the supplied reference brochure', description: 'A factory workspace image from the supplied reference brochure.' },
  { title: 'Exterior refresh', category: 'Exterior Painting', image: '/images/exterior-painting.webp', alt: 'House exterior painting in progress', description: 'An exterior painting reference showing a home refresh in progress.' },
  { title: 'Contemporary commercial interior', category: 'Commercial', image: '/images/commercial-interior.webp', alt: 'Contemporary interior with layered ceiling lighting', description: 'A spacious commercial-interior concept with a layered ceiling treatment.' },
  { title: 'Residential living space', category: 'Residential', image: '/images/hero-living-room.webp', alt: 'Bright residential living room with warm wood details', description: 'A residential living-room image supplied as a design reference.' },
  { title: 'Custom fabrication reference', category: 'Fabrication', image: '/images/project-custom-fabrication.webp', alt: 'Workshop finishing machinery from the supplied reference brochure', description: 'Workshop machinery from the supplied brochure; no gate photograph was included.' },
  { title: 'Interior design study', category: 'Living Room', image: '/images/interior-design-service.webp', alt: 'Living room interior study from a supplied design reference', description: 'A cropped interior-design reference illustrating a warm residential palette.' },
  { title: 'Interior painting reference', category: 'Residential', image: '/images/interior-painting.webp', alt: 'Interior wall painting in progress', description: 'An interior painting reference supplied with the project images.' },
  { title: 'Residential bath concept', category: 'Residential', image: '/images/bathroom-design.webp', alt: 'Small bathroom reference image from a supplied design collage', description: 'A small bathroom image cropped from a supplied design collage.' },
]
