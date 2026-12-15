import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="bg-white text-[#111111]">
      <div className="mx-auto flex min-h-[70px] max-w-[1440px] items-center justify-between gap-4 px-8 py-4">
        <div className="relative h-6 w-[100px] shrink-0">
          <Image
            src="/images/logo-abricot-black.svg"
            alt="Abricot"
            fill
            sizes="100px"
            className="object-contain"
          />
        </div>

        <p className="text-sm">&copy; Abricot 2026</p>
      </div>
    </footer>
  );
}
