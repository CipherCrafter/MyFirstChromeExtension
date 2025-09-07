const bookmarkImgUrl = chrome.runtime.getURL('assets/bookmark.png');
const AZ_Problem_Key = 'AZ_Problem_List';

window.addEventListener('load', addBookmarkButton);

const observer = new MutationObserver(() => {
    addBookmarkButton();
});

observer.observe(document.body, {childList: true, subtree: true});

addBookmarkButton();

function onProblemPage() {
    return window.location.pathname.startsWith('/problems/');
}

function addBookmarkButton() {
    if (!onProblemPage() || document.getElementById('add-bookmark-button')) {
        console.log('Not on a problem page, skipping bookmark button addition.');
        return;
    }

    const bookmarkButton = document.createElement('img');
    bookmarkButton.id = 'add-bookmark-button';
    bookmarkButton.src = bookmarkImgUrl;
    bookmarkButton.style.height = '30px';
    bookmarkButton.style.width = '30px';

    const askDoubtButton = document.getElementsByClassName('coding_list__V_ZOZ')[3];
    askDoubtButton.insertAdjacentElement('afterend', bookmarkButton);

    bookmarkButton.addEventListener('click', addNewBookmarkHandler);
}

async function addNewBookmarkHandler() {
    const currentBookmarks = await getCurrentBookmarks();

    const azProblemUrl = window.location.href;
    const UniqueId = extractUniqueProblemId(azProblemUrl);
    const problemHeadingElement = document.getElementsByClassName("coding_problem_info_heading__G9ueL")[0];
    const ProblemName = problemHeadingElement ? problemHeadingElement.innerText : 'Unknown Problem';

    if (currentBookmarks.some(bookmark => bookmark.id === UniqueId)) {
        alert('This problem is already bookmarked.');
        return;
    }

    const bookmarkObj = {
        id: UniqueId,
        name: ProblemName,
        url: azProblemUrl,
    }

    const updatedBookmarks = [...currentBookmarks, bookmarkObj];
    chrome.storage.sync.set({ [AZ_Problem_Key]: updatedBookmarks }, () => {
        console.log('Bookmark added:', bookmarkObj);
        alert('Bookmark added successfully!');
    });
}

function extractUniqueProblemId(url) {
    const start = url.indexOf('problems/') + 'problems/'.length;
    const end = url.indexOf('?', start);
    return end === -1 ? url.substring(start) : url.substring(start, end);
}

function getCurrentBookmarks() {
    return new Promise((resolve) => {
        chrome.storage.sync.get([AZ_Problem_Key], (result) => {
            const bookmarks = result[AZ_Problem_Key] || [];
            resolve(bookmarks);
        });
    });
}