"""All scenes of yt-ap-03: teaching boards (boards_a, boards_b), practice (boards_p) and the story beats (story)."""
SCENES = {}
for _m in ('boards_a', 'boards_b', 'boards_p', 'story_a', 'story_b'):
    try:
        SCENES.update(__import__(_m).SCENES)
    except ModuleNotFoundError as e:
        if _m not in str(e): raise
        print('scenes: no', _m)
