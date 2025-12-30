export function Logo({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <circle cx="12" cy="12" r="12" fill="black" />
            <path
                d="M12 6L17.1962 15H6.80385L12 6Z"
                fill="white"
            />
        </svg>
    );
}
