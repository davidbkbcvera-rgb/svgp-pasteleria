export default function PageHeading({
  eyebrow = "DULCE TRIGO",
  title,
  description,
  action,
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-[10px] font-semibold tracking-[.18em] text-emerald-800">
          {eyebrow}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm text-stone-500">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
