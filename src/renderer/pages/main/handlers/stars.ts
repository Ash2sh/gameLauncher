function addStarsHandler() {
  document.querySelectorAll(".game_content-rating").forEach((ratingBlock) => {
    const stars: NodeListOf<HTMLDivElement> =
      ratingBlock.querySelectorAll(".star");
    let activeRating: string = "0";

    stars.forEach((star) => {
      star.addEventListener("mouseover", () => {
        const value = star.getAttribute("data-value");
        highlightStars(value);
      });

      star.addEventListener("mouseleave", () => {
        highlightStars(activeRating);
      });

      star.addEventListener("click", () => {
        activeRating = star.getAttribute("data-value");
        ratingBlock.setAttribute("data-value", activeRating);
      });
    });

    function highlightStars(rating: string) {
      stars.forEach((star) => {
        star.classList.toggle(
          "star-active",
          star.getAttribute("data-value") <= rating
        );
      });
    }
  });
}

export default addStarsHandler;
