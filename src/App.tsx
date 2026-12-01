import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";

const buttonClasses =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

export function App() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl items-center px-5 py-10 sm:px-10">
      <section
        aria-labelledby="weekmargin-title"
        className="grid gap-8 overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16 lg:p-16"
      >
        <div>
          <h1
            id="weekmargin-title"
            className="text-[clamp(2rem,7vw,5rem)] leading-none font-semibold tracking-[-0.06em]"
          >
            Weekmargin
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-muted sm:text-lg">
            A personal planner for a realistic week around your routines, goals, and hobbies.
          </p>
          <Dialog>
            <DialogTrigger className={`mt-7 ${buttonClasses}`}>About</DialogTrigger>
            <DialogContent className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-3xl border border-line bg-surface p-6 text-ink shadow-xl sm:p-8">
              <DialogTitle className="text-2xl font-semibold tracking-tight">
                About Weekmargin
              </DialogTitle>
              <DialogDescription className="mt-3 leading-relaxed text-muted">
                Weekmargin is in development. It will help you build a reusable ideal week and
                adjust it when plans change.
              </DialogDescription>
              <DialogClose className={`mt-6 ${buttonClasses}`}>Close</DialogClose>
            </DialogContent>
          </Dialog>
        </div>
        <div
          aria-hidden="true"
          className="week-illustration grid h-36 grid-cols-7 grid-rows-4 gap-y-2 rounded-2xl border border-line bg-canvas p-3 sm:h-52 lg:h-64"
        >
          <div className="col-span-2 col-start-1 row-start-1 mx-1 rounded-md bg-mark-primary" />
          <div className="col-span-2 col-start-5 row-start-1 mx-1 rounded-md bg-mark-neutral" />
          <div className="col-span-3 col-start-2 row-start-2 mx-1 rounded-md bg-mark-secondary" />
          <div className="col-span-2 col-start-5 row-start-3 mx-1 rounded-md bg-mark-primary" />
          <div className="col-span-2 col-start-2 row-start-4 mx-1 rounded-md bg-mark-neutral" />
        </div>
      </section>
    </main>
  );
}
