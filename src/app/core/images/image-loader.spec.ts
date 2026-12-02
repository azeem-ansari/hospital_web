import { appImageLoader } from './image-loader';

describe('appImageLoader', () => {
  it('maps local names to the nearest generated WebP width', () => {
    expect(appImageLoader({ src: 'doctors/asha', width: 400 })).toBe(
      'images/doctors/asha-480.webp',
    );
    expect(appImageLoader({ src: 'doctors/asha', width: 1000 })).toBe(
      'images/doctors/asha-1600.webp',
    );
    expect(appImageLoader({ src: '/hero/main', width: 5000 })).toBe('images/hero/main-2400.webp');
    expect(appImageLoader({ src: 'hero/main' })).toBe('images/hero/main-1600.webp');
  });

  it('adds CDN resizing parameters to Unsplash and Pexels URLs', () => {
    expect(appImageLoader({ src: 'https://images.unsplash.com/photo-1', width: 960 })).toBe(
      'https://images.unsplash.com/photo-1?w=960&q=78&auto=format&fit=crop',
    );
    expect(appImageLoader({ src: 'https://images.pexels.com/p.jpg?x=1', width: 480 })).toBe(
      'https://images.pexels.com/p.jpg?x=1&auto=compress&cs=tinysrgb&w=480',
    );
  });

  it('leaves other URLs unchanged', () => {
    expect(appImageLoader({ src: 'https://cdn.example.com/a.jpg', width: 960 })).toBe(
      'https://cdn.example.com/a.jpg',
    );
  });
});
