import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Heart, ChevronLeft, ChevronRight, MessageSquare, Smartphone, ShoppingBag, ShieldCheck } from 'lucide-react';
import { Watch } from '../types';
import { BackButton } from './ui/BackButton';
import { Button, IconButton } from './ui/Button';
import { createSingleWatchWhatsAppMessage, formatWhatsAppLink } from '../utils/whatsapp';

interface WatchDetailPageProps {
  watch: Watch;
  onBack: () => void;
  backLabel: string;
  backLabelShort: string;
  isWishlisted: boolean;
  onToggleWishlist: (watch: Watch) => void;
  onAddToCart: (watch: Watch, engravingText?: string, giftWrapping?: boolean, selectedPhotoNumber?: number) => void;
  onOpenTryOn: (watch: Watch) => void;
  onOpenConcierge: (watch: Watch, photoNumber?: number) => void;
}

export const WatchDetailPage: React.FC<WatchDetailPageProps> = ({
  watch,
  onBack,
  backLabel,
  backLabelShort,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onOpenTryOn,
  onOpenConcierge,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const totalImages = watch.images.length;

  const handleSliderScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    if (!container.clientWidth) return;
    const newIndex = Math.round(container.scrollLeft / container.clientWidth);
    if (newIndex !== activeImageIndex && newIndex >= 0 && newIndex < totalImages) {
      setActiveImageIndex(newIndex);
    }
  };

  const scrollToImage = (index: number) => {
    if (!scrollContainerRef.current) return;
    const width = scrollContainerRef.current.clientWidth;
    scrollContainerRef.current.scrollTo({
      left: index * width,
      behavior: 'smooth',
    });
    setActiveImageIndex(index);
  };

  const prevImage = () => {
    const newIndex = activeImageIndex === 0 ? totalImages - 1 : activeImageIndex - 1;
    scrollToImage(newIndex);
  };

  const nextImage = () => {
    const newIndex = activeImageIndex === totalImages - 1 ? 0 : activeImageIndex + 1;
    scrollToImage(newIndex);
  };

  const handleAcquire = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onAddToCart(watch, undefined, undefined, activeImageIndex + 1);
  };

  const handleDirectWhatsApp = () => {
    const msg = createSingleWatchWhatsAppMessage(
      watch.name,
      watch.price,
      watch.referenceNumber,
      undefined,
      undefined,
      activeImageIndex + 1
    );
    window.open(formatWhatsAppLink(msg), '_blank');
  };

  // Keyboard navigation for ← / →
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (totalImages <= 1) return;
      if (e.key === 'ArrowLeft') {
        prevImage();
      } else if (e.key === 'ArrowRight') {
        nextImage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalImages, activeImageIndex]);

  return (
    <div className="min-h-screen bg-[#FCFBF9] text-[#221F1B] pb-28 sm:pb-16 relative w-full overflow-x-hidden font-sans">
      {/* Top Navigation & Breadcrumb Bar */}
      <div
        className={
          'sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-[#E8E2D5] px-4 sm:px-6 py-2.5 transition-shadow duration-300 ' +
          (scrolled ? 'bar-shadow' : '')
        }
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <BackButton label={backLabel} shortLabel={backLabelShort} onClick={onBack} tone="bar" />
          <div className="text-[10px] uppercase tracking-[0.2em] text-[#8C8275]">
            {watch.brand} · {watch.referenceNumber}
          </div>
        </div>
      </div>

      {/* Main Detail Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-2 sm:pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Main Image & Thumbnails */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="aspect-square img-frame photo-drop relative mb-3 overflow-hidden rounded-2xl group">
              {/* Slide-by-slide image container with touch swipe support */}
              <div
                ref={scrollContainerRef}
                onScroll={handleSliderScroll}
                className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth touch-pan-x scrollbar-none"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {watch.images.map((img, idx) => (
                  <div key={idx} className="w-full h-full flex-shrink-0 snap-center relative">
                    <img
                      src={img}
                      alt={`${watch.name} - ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const fallback = watch.imageFallbacks[idx] || watch.imageFallbacks[0];
                        if (fallback && e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-full h-full object-cover select-none"
                      draggable={false}
                    />
                  </div>
                ))}
              </div>

              {totalImages > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white text-[#221F1B] p-2 rounded-full shadow-md transition-opacity duration-200 focus:outline-none"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={nextImage}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white/80 hover:bg-white text-[#221F1B] p-2 rounded-full shadow-md transition-opacity duration-200 focus:outline-none"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-3 right-3 z-10 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-white tracking-wider pointer-events-none">
                    {activeImageIndex + 1} / {totalImages}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail selector */}
            {totalImages > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {watch.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => scrollToImage(idx)}
                    className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                      activeImageIndex === idx ? 'border-[#B8934A] shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const fallback = watch.imageFallbacks[idx] || watch.imageFallbacks[0];
                        if (fallback && e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right Column: Title, Price & Order Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="flex flex-col justify-center space-y-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#8C8275]">{watch.referenceNumber}</span>
                <span className="text-[10px] uppercase font-semibold text-[#B8934A] tracking-wider">
                  {watch.subCollection}
                </span>
              </div>
              <h1 className="font-serif-luxury text-3xl sm:text-4xl font-light text-[#221F1B] leading-tight mb-2">
                {watch.name}
              </h1>

              {/* Price */}
              <div className="text-2xl sm:text-3xl font-serif-luxury font-normal text-[#221F1B]">
                {watch.formattedPrice}
              </div>

              {/* Selected Photo Indicator */}
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#F0EAE0]">
                <span className="text-xs uppercase font-semibold text-[#B8934A] bg-[#FAF5EB] px-3 py-1 rounded-full border border-[#E5DBCA]">
                  Watch Photo #{activeImageIndex + 1}
                </span>
                <span className="text-[11px] text-[#8C8275]">Selected variation sent in order</span>
              </div>
            </div>

            {/* Main Action Buttons */}
            <div className="space-y-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                block
                icon={<ShoppingBag className="w-4 h-4" />}
                onClick={handleAcquire}
                className="touch-manipulation"
              >
                Acquire ({watch.formattedPrice})
              </Button>

              <Button
                variant={isWishlisted ? 'gold' : 'secondary'}
                size="lg"
                block
                icon={<Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-[#B8934A]' : ''}`} />}
                onClick={() => onToggleWishlist(watch)}
                className="touch-manipulation"
              >
                {isWishlisted ? 'In Wishes' : 'Add to Wishes'}
              </Button>

              {/* Secondary Actions: Try-On & Specialist Concierge */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Smartphone className="w-3.5 h-3.5 text-[#B8934A]" />}
                  onClick={() => onOpenTryOn(watch)}
                  className="touch-manipulation"
                >
                  Wrist Simulator
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<ShieldCheck className="w-3.5 h-3.5 text-[#B8934A]" />}
                  onClick={() => onOpenConcierge(watch, activeImageIndex + 1)}
                  className="touch-manipulation"
                >
                  Specialist Help
                </Button>
              </div>
            </div>

            {/* Description */}
            <div className="pt-4 border-t border-[#F0EAE0] space-y-2 text-xs text-[#736B60] leading-relaxed">
              <p>{watch.description || watch.shortDescription}</p>
            </div>
          </motion.div>

        </div>
      </main>

      {/* Sticky Mobile Action Bar (Always accessible on small screens) */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E2D5] p-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] sm:hidden flex items-center gap-2">
        <IconButton
          label={isWishlisted ? 'In Wishes' : 'Add to Wishes'}
          icon={<Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current text-[#B8934A]' : ''}`} />}
          variant={isWishlisted ? 'gold' : 'secondary'}
          size="lg"
          onClick={() => onToggleWishlist(watch)}
          className="touch-manipulation"
        />
        
        <Button
          variant="primary"
          size="lg"
          block
          icon={<ShoppingBag className="w-4 h-4" />}
          onClick={handleAcquire}
          className="flex-1 text-xs touch-manipulation"
        >
          Acquire ({watch.formattedPrice})
        </Button>

        <IconButton
          label="Order via WhatsApp"
          icon={<MessageSquare className="w-5 h-5 fill-white" />}
          variant="whatsapp"
          size="lg"
          onClick={handleDirectWhatsApp}
          className="touch-manipulation"
        />
      </div>
    </div>
  );
};

