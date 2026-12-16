// Pagination Props
interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export default function Pagination({ 
    currentPage, 
    totalPages, 
    onPageChange 
}: PaginationProps) {
    const handlePrevious = () => {
        if (currentPage > 1) {
            onPageChange(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages) {
            onPageChange(currentPage + 1);
        }
    };

    const handlePageClick = (page: number) => {
        onPageChange(page);
    };

    return (
        <div className="pagination">
            <button 
                className="pagination-btn" 
                onClick={handlePrevious}
                disabled={currentPage === 1}
            >
                ‹
            </button>
            
            <button 
                className={`pagination-btn ${currentPage === 1 ? 'active' : ''}`} 
                onClick={() => handlePageClick(1)}
            >
                1
            </button>

            {/* Left dots */}
            {currentPage > 3 && (
                <span className="pagination-dots">...</span>
            )}

            {/* Previous page */}
            {currentPage > 2 && (
                <button
                    className="pagination-btn"
                    onClick={() => handlePageClick(currentPage - 1)}
                >
                    {currentPage - 1}
                </button>
            )}

            {/* Current page */}
            {currentPage !== 1 && currentPage !== totalPages && (
                <button className="pagination-btn active">
                    {currentPage}
                </button>
            )}

            {/* Next page */}
            {currentPage < totalPages - 1 && (
                <button
                    className="pagination-btn"
                    onClick={() => handlePageClick(currentPage + 1)}
                >
                    {currentPage + 1}
                </button>
            )}

            {/* Right dots */}
            {currentPage < totalPages - 2 && (
                <span className="pagination-dots">...</span>
            )}

            {/* Last page */}
            {totalPages > 1 && (
                <button
                    className={`pagination-btn ${currentPage === totalPages ? 'active' : ''}`}
                    onClick={() => handlePageClick(totalPages)}
                >
                    {totalPages}
                </button>
            )}

            <button
                className="pagination-btn"
                onClick={handleNext}
                disabled={currentPage === totalPages}
            >
                ›
            </button>
        </div>
    );
}
