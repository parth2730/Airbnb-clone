from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from auth import get_current_user
from database import get_db
from models import Listing, Review, User
from schemas import ListingReviewsOut, ReviewCreate, ReviewOut
from serializers import compute_rating_breakdown, serialize_review

router = APIRouter(prefix="/api/reviews", tags=["Reviews"])


@router.get("/listing/{listing_id}", response_model=ListingReviewsOut)
def get_listing_reviews(listing_id: int, db: Session = Depends(get_db)):
    listing = db.get(Listing, listing_id)
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    reviews = list(
        db.scalars(
            select(Review)
            .options(selectinload(Review.author))
            .where(Review.listing_id == listing_id)
            .order_by(Review.created_at.desc())
        ).all()
    )
    return ListingReviewsOut(
        listing_id=listing_id,
        breakdown=compute_rating_breakdown(reviews),
        reviews=[serialize_review(r) for r in reviews],
    )


@router.post("/listing/{listing_id}", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    listing_id: int,
    payload: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    listing = db.get(Listing, listing_id)
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    overall_rating = round(
        (
            payload.cleanliness
            + payload.accuracy
            + payload.checkin
            + payload.communication
            + payload.location
            + payload.value
        )
        / 6,
        2,
    )

    review = Review(
        listing_id=listing_id,
        user_id=current_user.id,
        rating=overall_rating,
        cleanliness=payload.cleanliness,
        accuracy=payload.accuracy,
        checkin=payload.checkin,
        communication=payload.communication,
        location=payload.location,
        value=payload.value,
        comment=payload.comment.strip(),
    )
    db.add(review)
    db.commit()

    created = db.scalar(
        select(Review).options(selectinload(Review.author)).where(Review.id == review.id)
    )
    return serialize_review(created)


@router.delete("/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_review(
    review_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    review = db.get(Review, review_id)
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found.",
        )
    if review.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own reviews.",
        )
    db.delete(review)
    db.commit()
    return None
