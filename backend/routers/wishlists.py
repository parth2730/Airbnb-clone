from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from auth import get_current_user
from database import get_db
from models import Listing, User, Wishlist
from schemas import WishlistItemOut, WishlistToggleOut
from serializers import serialize_listing_card

router = APIRouter(prefix="/api/wishlists", tags=["Wishlists"])


@router.get("", response_model=list[WishlistItemOut])
def get_wishlists(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items = db.scalars(
        select(Wishlist)
        .options(
            selectinload(Wishlist.listing).selectinload(Listing.images),
            selectinload(Wishlist.listing).selectinload(Listing.host),
            selectinload(Wishlist.listing).selectinload(Listing.reviews),
        )
        .where(Wishlist.user_id == current_user.id)
        .order_by(Wishlist.created_at.desc())
    ).all()

    wishlisted_ids = {item.listing_id for item in items}
    return [
        WishlistItemOut(
            id=item.id,
            listing_id=item.listing_id,
            created_at=item.created_at,
            listing=serialize_listing_card(item.listing, wishlisted_ids),
        )
        for item in items
        if item.listing and item.listing.is_active
    ]


@router.post("/toggle/{listing_id}", response_model=WishlistToggleOut)
def toggle_wishlist(
    listing_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    listing = db.get(Listing, listing_id)
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Listing not found.",
        )

    existing = db.scalar(
        select(Wishlist).where(
            Wishlist.user_id == current_user.id,
            Wishlist.listing_id == listing_id,
        )
    )
    if existing:
        db.delete(existing)
        db.commit()
        return WishlistToggleOut(listing_id=listing_id, is_wishlisted=False)

    wishlist_entry = Wishlist(user_id=current_user.id, listing_id=listing_id)
    db.add(wishlist_entry)
    db.commit()
    return WishlistToggleOut(listing_id=listing_id, is_wishlisted=True)


@router.delete("/{listing_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_wishlist(
    listing_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = db.scalar(
        select(Wishlist).where(
            Wishlist.user_id == current_user.id,
            Wishlist.listing_id == listing_id,
        )
    )
    if existing:
        db.delete(existing)
        db.commit()
    return None
