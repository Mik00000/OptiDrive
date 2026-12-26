"use client";

import { useRef, useState } from 'react';
import { SAMPLE, formatFileSize, savedPercent } from './sample';

type Option = { value: string; label: string };

const PARAMS = {
  w: { name: 'Width', options: [{ value: '2400', label: '2400' }, { value: '800', label: '800' }, { value: '320', label: '320' }] },
  h: { name: 'Height', options: [{ value: 'auto', label: 'auto' }, { value: '600', label: '600' }] },
  f: { name: 'Format', options: [{ value: 'webp', label: 'webp' }, { value: 'avif', label: 'avif' }, { value: 'jpeg', label: 'jpeg' }] },
  q: { name: 'Quality', options: [{ value: '80', label: '80' }, { value: '50', label: '50' }] },
  wm: { name: 'Watermark', options: [{ value: 'false', label: 'false' }, { value: 'true', label: 'true' }] },
} satisfies Record<string, { name: string; options: Option[] }>;

type ParamKey = keyof typeof PARAMS;
type Params = Record<ParamKey, string>;

const PARAM_KEYS = Object.keys(PARAMS) as ParamKey[];
const INITIAL: Params = { w: '2400', h: 'auto', f: 'webp', q: '80', wm: 'false' };

const getFileName = ({ w, h, f, q, wm }: Params) =>
  `w${w}${h === 'auto' ? '' : `-h${h}`}${wm === 'true' ? '-wm' : ''}-q${q}.${f}`;

const getImageUrl = (fileName: string) => `/images/landing/${fileName}`;

export function UrlPlayground() {
  const [params, setParams] = useState<Params>(INITIAL);
  const [shownFile, setShownFile] = useState(getFileName(INITIAL));
  const requestedFile = useRef(shownFile);
  const image = SAMPLE.variants[shownFile];

  const handleChange = (key: ParamKey, value: string) => {
    const nextParams = { ...params, [key]: value };
    const fileName = getFileName(nextParams);
    setParams(nextParams);
    requestedFile.current = fileName;

    // Swap only once the file has arrived: otherwise the old photo is stretched to the new size.
    const loader = new Image();
    const show = () => {
      if (requestedFile.current === fileName) setShownFile(fileName);
    };
    loader.onload = show;
    loader.onerror = show;
    loader.src = getImageUrl(fileName);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2 font-mono text-[15px] text-text-light md:text-base">
        <span className="text-text-muted break-all">api.optidrive.app/api/public/media/view/bridge</span>
        {PARAM_KEYS.map((key, index) => (
          <label key={key} className="inline-flex items-center whitespace-nowrap">
            <span aria-hidden="true">{index === 0 ? '?' : '&'}{key}=</span>
            <span className="sr-only">{PARAMS[key].name}</span>
            <select
              value={params[key]}
              onChange={(event) => handleChange(key, event.target.value)}
              className="h-11 cursor-pointer rounded-md border border-accent bg-accent/25 px-2 font-semibold text-text-light transition-colors hover:bg-accent/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white [&>option]:bg-card"
            >
              {PARAMS[key].options.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_15rem] lg:gap-10">
        <div className="flex h-[260px] items-center justify-center bg-card sm:h-[440px] lg:h-[clamp(400px,calc(100svh-25rem),620px)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image would re-encode the file whose size is shown */}
          <img
            src={getImageUrl(shownFile)}
            alt={`A red tower of the Golden Gate Bridge from below, ${image.width} by ${image.height} pixels${shownFile.includes('-wm') ? ', with a text watermark' : ''}`}
            width={image.width}
            height={image.height}
            fetchPriority="high"
            className="h-auto max-h-full w-auto max-w-full object-contain"
          />
        </div>

        <dl aria-live="polite" className="flex flex-col gap-6 tabular-nums lg:justify-end">
          <div>
            <dt className="text-base">Uploaded JPEG</dt>
            <dd className="font-display text-2xl font-semibold text-text-light">{formatFileSize(SAMPLE.original.bytes)}</dd>
            <dd className="text-sm">{SAMPLE.original.width} × {SAMPLE.original.height} pixels</dd>
            <dd aria-hidden="true" className="mt-3 h-1.5 bg-text-muted" />
          </div>
          <div>
            <dt className="text-base">Served from this URL</dt>
            <dd className="font-display text-4xl font-semibold text-text-light">{formatFileSize(image.bytes)}</dd>
            <dd className="text-sm">{image.width} × {image.height} pixels, {savedPercent(image.bytes)}% smaller file</dd>
            <dd
              aria-hidden="true"
              className="mt-3 h-1.5 origin-left bg-text-light transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleX(${image.bytes / SAMPLE.original.bytes})` }}
            />
          </div>
        </dl>
      </div>
    </div>
  );
}
