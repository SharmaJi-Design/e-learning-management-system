from fastapi import APIRouter, Depends, HTTPException, status
from app.db import init_db, get_profiles_collection
from app.auth import get_current_user
from app.schemas import UserProfileResponse, UserProfileUpdate
from app.models import UserProfile

router = APIRouter()

@router.on_event('startup')
async def startup_db():
    await init_db()

@router.get('/me', response_model=UserProfileResponse)
async def read_current_user(current_user: UserProfile = Depends(get_current_user)):
    profiles = get_profiles_collection()
    profile = await profiles.find_one({'email': current_user.email})
    if profile:
        return _normalize_profile(profile, current_user)

    return {
        'email': current_user.email,
        'roles': current_user.roles,
        'full_name': None,
        'username': None,
        'avatar_url': None,
        'selected_course': None,
        'bio': None,
        'date_of_birth': None,
        'country': None,
        'city': None,
        'address': None,
        'gender': None,
        'likes': 0,
        'dislikes': 0,
        'followers_count': 0,
        'following_count': 0,
        'preferences': {}
    }

@router.patch('/me', response_model=UserProfileResponse)
async def update_current_user(
    update: UserProfileUpdate,
    current_user: UserProfile = Depends(get_current_user)
):
    profiles = get_profiles_collection()
    profile = await profiles.find_one({'email': current_user.email})
    update_data = update.dict(exclude_unset=True)

    if 'bio' in update_data:
        if _count_words(update_data['bio']) > 230:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail='Bio must be 230 words or fewer.'
            )

    if 'username' in update_data:
        existing_username = await profiles.find_one(
            {'username': update_data['username'], 'email': {'$ne': current_user.email}}
        )
        if existing_username:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail='Username is already taken.'
            )

    if profile:
        if update_data:
            await profiles.update_one({'email': current_user.email}, {'$set': update_data})
    else:
        profile_data = {
            'email': current_user.email,
            'roles': current_user.roles,
            'likes': 0,
            'dislikes': 0,
            'followers': [],
            'following': [],
            **update_data
        }
        await profiles.insert_one(profile_data)

    updated_profile = await profiles.find_one({'email': current_user.email})
    return _normalize_profile(updated_profile, current_user)


@router.get('/{username}', response_model=UserProfileResponse)
async def read_user_profile(username: str, current_user: UserProfile = Depends(get_current_user)):
    profile = await _find_profile_by_username(username)
    return _normalize_profile(profile, current_user)


@router.post('/{username}/like', response_model=UserProfileResponse)
async def like_user_profile(username: str, current_user: UserProfile = Depends(get_current_user)):
    if await _find_profile_by_username(username) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found')

    if current_user.email == (await _find_profile_by_username(username))['email']:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Cannot like your own profile')

    profiles = get_profiles_collection()
    await profiles.update_one({'username': username}, {'$inc': {'likes': 1}})
    profile = await _find_profile_by_username(username)
    return _normalize_profile(profile, current_user)


@router.post('/{username}/dislike', response_model=UserProfileResponse)
async def dislike_user_profile(username: str, current_user: UserProfile = Depends(get_current_user)):
    if await _find_profile_by_username(username) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found')

    if current_user.email == (await _find_profile_by_username(username))['email']:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Cannot dislike your own profile')

    profiles = get_profiles_collection()
    await profiles.update_one({'username': username}, {'$inc': {'dislikes': 1}})
    profile = await _find_profile_by_username(username)
    return _normalize_profile(profile, current_user)


@router.post('/{username}/follow', response_model=UserProfileResponse)
async def follow_user_profile(username: str, current_user: UserProfile = Depends(get_current_user)):
    target_profile = await _find_profile_by_username(username)
    if target_profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found')

    if current_user.email == target_profile['email']:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Cannot follow yourself')

    profiles = get_profiles_collection()
    await profiles.update_one(
        {'username': username},
        {'$addToSet': {'followers': current_user.email}}
    )
    await profiles.update_one(
        {'email': current_user.email},
        {'$addToSet': {'following': target_profile['email']}},
        upsert=True
    )
    profile = await _find_profile_by_username(username)
    return _normalize_profile(profile, current_user)


@router.post('/{username}/unfollow', response_model=UserProfileResponse)
async def unfollow_user_profile(username: str, current_user: UserProfile = Depends(get_current_user)):
    target_profile = await _find_profile_by_username(username)
    if target_profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found')

    profiles = get_profiles_collection()
    await profiles.update_one({'username': username}, {'$pull': {'followers': current_user.email}})
    await profiles.update_one({'email': current_user.email}, {'$pull': {'following': target_profile['email']}})
    profile = await _find_profile_by_username(username)
    return _normalize_profile(profile, current_user)


def _count_words(text: str) -> int:
    return len(text.strip().split()) if text and text.strip() else 0


async def _find_profile_by_username(username: str):
    profiles = get_profiles_collection()
    return await profiles.find_one({'username': username})


def _normalize_profile(profile: dict, current_user: UserProfile) -> dict:
    if profile is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='User not found')

    followers = profile.get('followers', []) or []
    following = profile.get('following', []) or []
    return {
        'email': profile['email'],
        'roles': profile.get('roles', current_user.roles),
        'full_name': profile.get('full_name'),
        'username': profile.get('username'),
        'avatar_url': profile.get('avatar_url'),
        'selected_course': profile.get('selected_course'),
        'bio': profile.get('bio'),
        'date_of_birth': profile.get('date_of_birth'),
        'country': profile.get('country'),
        'city': profile.get('city'),
        'address': profile.get('address'),
        'gender': profile.get('gender'),
        'likes': profile.get('likes', 0),
        'dislikes': profile.get('dislikes', 0),
        'followers_count': len(followers),
        'following_count': len(following),
        'preferences': profile.get('preferences', {})
    }
