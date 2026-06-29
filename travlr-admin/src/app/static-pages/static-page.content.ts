export type PageSection = 'rooms' | 'meals' | 'news' | 'about' | 'contact';

export interface PageItem {
  title: string;
  description: string;
  image: string;
}

export interface PageContent {
  heading: string;
  intro: string;
  items: PageItem[];
}

export const pageContent: Record<PageSection, PageContent> = {
  rooms: {
    heading: 'Rooms',
    intro: 'Choose from practical room options designed for comfortable resort stays.',
    items: [
      {
        title: 'First Class Room',
        description: 'A spacious room with premium amenities and easy access to resort services.',
        image: 'assets/images/first-class.jpg',
      },
      {
        title: 'Deluxe Room',
        description: 'A balanced room option with quiet finishes and coastal views.',
        image: 'assets/images/deluxe.jpg',
      },
      {
        title: 'Suite Room',
        description: 'A larger suite for travelers who want extra room and an elevated view.',
        image: 'assets/images/suite.jpg',
      },
    ],
  },
  meals: {
    heading: 'Meals',
    intro: 'Fresh food options prepared daily by the resort hospitality team.',
    items: [
      {
        title: 'Seafood Special',
        description: 'Local catches served with bright, seasonal sides.',
        image: 'assets/images/seafoods.jpg',
      },
      {
        title: 'Desserts',
        description: 'Signature desserts and lighter treats for the end of the day.',
        image: 'assets/images/desserts.jpg',
      },
      {
        title: 'Buffet',
        description: 'A rotating buffet with breakfast, lunch, and dinner options.',
        image: 'assets/images/buffet.jpg',
      },
    ],
  },
  news: {
    heading: 'News',
    intro: 'Updates and stories from Travlr Getaways destinations.',
    items: [
      {
        title: 'Experience Kayaking',
        description: 'Popular guided water activities for the current travel season.',
        image: 'assets/images/kayak.jpg',
      },
      {
        title: 'Sound of the Sea',
        description: 'New wellness packages built around slower coastal mornings.',
        image: 'assets/images/sea-sound.jpg',
      },
    ],
  },
  about: {
    heading: 'About',
    intro: 'Travlr Getaways connects travelers with resort stays, coastal activities, and managed travel packages.',
    items: [
      {
        title: 'Our Crew',
        description: 'Hospitality specialists focused on dependable, memorable trips.',
        image: 'assets/images/hospitality-team.jpg',
      },
      {
        title: 'Amenities',
        description: 'Comfort, adventure, and convenience across each package.',
        image: 'assets/images/resort-amenities.jpg',
      },
    ],
  },
  contact: {
    heading: 'Contact',
    intro: 'Need help with a package, booking, or resort detail? Reach out to the team.',
    items: [
      {
        title: 'Email Us',
        description: 'support@travlrgetaways.example',
        image: 'assets/images/hospitality-team.jpg',
      },
      {
        title: 'Call Us',
        description: '1-800-999-9999',
        image: 'assets/images/resort-amenities.jpg',
      },
    ],
  },
};

export const getPageContent = (section: string | undefined): PageContent =>
  pageContent[(section as PageSection) ?? 'about'] ?? pageContent.about;
