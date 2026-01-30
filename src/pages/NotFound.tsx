const NotFound = () => {

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="text-center max-w-md w-full">
        <h1 className="mb-4 text-5xl md:text-6xl font-bold">404</h1>
        <p className="mb-6 text-lg md:text-xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="inline-block text-primary underline hover:text-primary/90 text-base md:text-lg">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
