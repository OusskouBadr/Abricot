import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="bg-white text-[#111111]">
      <div className="mx-auto flex min-h-[70px] max-w-[1440px] items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <div className="relative h-6 w-20 shrink-0 sm:w-[100px]">
          <Image
            src="/images/logo-abricot-black.svg"
            alt="Abricot"
            fill
            sizes="(min-width: 640px) 100px, 80px"
            className="object-contain"
          />
        </div>

        <p className="text-xs whitespace-nowrap sm:text-sm">
          &copy; Abricot 2026
        </p>
      </div>
    </footer>
  );
}