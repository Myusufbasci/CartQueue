let state = {
    users: [],
    lists: [],
    purchaseHistory: []
};

function calculateNextUser(listId) {
    const list = state.lists.find(l => l.id === listId);
    if (!list) return 'List Not Found';
    
    if (list.manual_next_user) { 
        const manualUser = state.users.find(u => u.id === list.manual_next_user);
        return manualUser ? manualUser.name : 'Not Specified';
    }

    const activeUsers = state.users.filter(user => {
        const coeffEntry = list.coefficients.find(c => c.user_id === user.id); 
        return coeffEntry && coeffEntry.value > 0;
    });

    if (activeUsers.length === 0) {
        return 'No Users';
    }

    const listPurchases = state.purchaseHistory.filter(p => p.list_id === listId); 

    const scores = activeUsers.map(user => {
        const coeffEntry = list.coefficients.find(c => c.user_id === user.id);
        const coefficient = coeffEntry ? coeffEntry.value : 1;
        const purchaseCount = listPurchases.filter(p => p.user_id === user.id).length; 
        const score = purchaseCount / coefficient;
        
        return {
            userId: user.id,
            name: user.name,
            score: score
        };
    });

    scores.sort((a, b) => {
        if (a.score === b.score) {
            return state.users.findIndex(u => u.id === a.userId) - 
                   state.users.findIndex(u => u.id === b.userId);
        }
        return a.score - b.score;
    });

    return scores[0].name;
}

function getCurrentCycle(listId) {
    const list = state.lists.find(l => l.id === listId);
    if (!list) return 0;
    
    const listPurchases = state.purchaseHistory.filter(p => p.list_id === listId);
    
    const activeUsers = state.users.filter(user => {
        const coeffEntry = list.coefficients.find(c => c.user_id === user.id);
        return coeffEntry && coeffEntry.value > 0;
    });
    
    if (activeUsers.length === 0) return 0;
    
    let minCycle = Infinity;
    
    activeUsers.forEach(user => {
        const coeffEntry = list.coefficients.find(c => c.user_id === user.id);
        const coefficient = coeffEntry ? coeffEntry.value : 1;
        const purchaseCount = listPurchases.filter(p => p.user_id === user.id).length;
        const userCycle = Math.floor(purchaseCount / coefficient);
        
        minCycle = Math.min(minCycle, userCycle);
    });
    
    return minCycle === Infinity ? 0 : minCycle;
}

function canUserPurchase(listId, userId) {
    const list = state.lists.find(l => l.id === listId);
    if (!list) return false;
    
    const coeffEntry = list.coefficients.find(c => c.user_id === userId);
    if (!coeffEntry || coeffEntry.value === 0) return false;
    
    const currentCycle = getCurrentCycle(listId);
    const listPurchases = state.purchaseHistory.filter(p => p.list_id === listId && p.user_id === userId);
    const userPurchaseCount = listPurchases.length;
    const coefficient = coeffEntry.value;
    
    const maxAllowedPurchases = (currentCycle + 1) * coefficient;
    
    return userPurchaseCount < maxAllowedPurchases;
}

function renderUsers() {
    const userList = document.getElementById('user-list');
    if (state.users.length === 0) {
        userList.innerHTML = '<div class="empty-message">No users added yet</div>';
        return;
    }
    userList.innerHTML = state.users.map(user => `
        <div class="user-item">
            <span>${user.name}</span>
            <button onclick="deleteUser('${user.id}')">Delete</button>
        </div>
    `).join('');
}

function renderCoefficientInputs() {
    const coeffContainer = document.getElementById('new-list-coefficients');
    if (state.users.length === 0) {
        coeffContainer.innerHTML = '<div class="empty-coeff-message">Add users first</div>';
        return;
    }
    coeffContainer.innerHTML = state.users.map(user => `
        <div class="coeff-input-item">
            <label>${user.name}:</label>
            <input type="number" 
                   class="new-list-coeff-input" 
                   data-user-id="${user.id}" 
                   min="0" 
                   value="1" 
                   required>
        </div>
    `).join('');
}

function renderLists() {
    const listsContainer = document.getElementById('lists-container');
    if (state.lists.length === 0) {
        listsContainer.innerHTML = '<div class="empty-message">No lists added yet</div>';
        return;
    }
    listsContainer.innerHTML = state.lists.map(list => {
        const listPurchases = state.purchaseHistory.filter(p => p.list_id === list.id);
        const nextUserName = calculateNextUser(list.id);
        
        const activeUsers = state.users.filter(user => {
            const coeffEntry = list.coefficients.find(c => c.user_id === user.id);
            return coeffEntry && coeffEntry.value > 0;
        });
        
        const coefficientsDisplay = list.coefficients
            .filter(coeff => coeff.value > 0)
            .map(coeff => {
                const user = state.users.find(u => u.id === coeff.user_id);
                return user ? `${user.name}: ${coeff.value}` : '';
            })
            .filter(Boolean)
            .join(', ');
        
        let visualsHTML = '';
        if (activeUsers.length > 0) {
            visualsHTML = '<div class="list-card-visuals">';
            activeUsers.forEach(user => {
                const coeffEntry = list.coefficients.find(c => c.user_id === user.id);
                const totalBoxes = coeffEntry ? coeffEntry.value : 0;
                
                if (totalBoxes > 0) {
                    const purchaseCount = listPurchases.filter(p => p.user_id === user.id).length;
                    const currentCycle = getCurrentCycle(list.id);
                    const purchasesInCurrentCycle = purchaseCount - (currentCycle * totalBoxes);
                    const filledBoxes = purchasesInCurrentCycle;
                    
                    visualsHTML += `<div class="user-slots">`;
                    visualsHTML += `<span class="user-slots-name">${user.name}:</span>`;
                    for (let i = 0; i < totalBoxes; i++) {
                        const filledClass = i < filledBoxes ? ' filled' : '';
                        visualsHTML += `<div class="slot-box${filledClass}"></div>`;
                    }
                    visualsHTML += `</div>`;
                }
            });
            visualsHTML += '</div>';
        }
        
        const purchaseButtons = activeUsers.map(user => {
            const canPurchase = canUserPurchase(list.id, user.id);
            const disabledAttr = canPurchase ? '' : ' disabled';
            const disabledClass = canPurchase ? '' : ' disabled';
            return `
                <button class="buy-button${disabledClass}" 
                        onclick="handlePurchase('${list.id}', '${user.id}')"${disabledAttr}>
                    ${user.name} Purchased
                </button>
            `;
        }).join('');

        const manualTurnOptions = `
            <option value="">Automatic</option>
            ${activeUsers.map(user => `
                <option value="${user.id}" ${list.manual_next_user === user.id ? 'selected' : ''}>
                    ${user.name}
                </option>
            `).join('')}
        `;

        return `
            <div class="list-card">
                <h3>${list.name}</h3>
                ${coefficientsDisplay ? `<div class="list-coefficients"><strong>Coefficients:</strong><span>${coefficientsDisplay}</span></div>` : ''}
                ${visualsHTML}
                <div class="next-user">Next Person: ${nextUserName}</div>
                ${activeUsers.length > 0 ? `
                    <div class="purchase-buttons">${purchaseButtons}</div>
                    <div class="manual-turn-container">
                        <label>Change Turn:</label>
                        <select class="manual-turn" onchange="handleManualTurn('${list.id}', this.value)">
                            ${manualTurnOptions}
                        </select>
                    </div>
                ` : '<div class="empty-message">No active users in this list</div>'}
                <button class="delete-list-button" onclick="deleteList('${list.id}')">
                    Delete List
                </button>
            </div>
        `;
    }).join('');
}

function renderUndoButton() {
    const undoButton = document.getElementById('undo-button');
    undoButton.disabled = state.purchaseHistory.length === 0;
}

function renderAll() {
    renderUsers();
    renderCoefficientInputs();
    renderLists();
    renderUndoButton();
}

async function addUser(event) {
    event.preventDefault();
    const nameInput = document.getElementById('new-user-name');
    const name = nameInput.value.trim();
    
    if (!name) {
        alert('Please enter a valid name');
        return;
    }

    const { error } = await supabase.from('users').insert({ name: name });
    
    if (error) {
        console.error('Failed to add user:', error);
    } else {
        nameInput.value = '';
    }
}

async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user? (All history will be deleted)')) {
        return;
    }
    
    const { error } = await supabase.from('users').delete().eq('id', userId);

    if (error) {
        console.error('Failed to delete user:', error);
    }
}

async function addList(event) {
    event.preventDefault();
    const nameInput = document.getElementById('new-list-name');
    const name = nameInput.value.trim();
    
    if (!name) {
        alert('Please enter a list name');
        return;
    }

    const { data: newList, error: listError } = await supabase
        .from('lists')
        .insert({ name: name })
        .select();

    if (listError || !newList || newList.length === 0) {
        console.error('Failed to create list:', listError);
        return;
    }

    const listId = newList[0].id;

    const coeffInputs = document.querySelectorAll('.new-list-coeff-input');
    const coefficientsToInsert = [];
    
    coeffInputs.forEach(input => {
        const userId = input.getAttribute('data-user-id');
        const value = parseInt(input.value);
        
        if (userId && value >= 0) {
            coefficientsToInsert.push({
                list_id: listId,
                user_id: userId,
                value: value
            });
        }
    });

    if (coefficientsToInsert.length > 0) {
        const { error: coeffError } = await supabase.from('coefficients').insert(coefficientsToInsert);
        if (coeffError) {
            console.error('Failed to add coefficients:', coeffError);
        }
    }
    
    nameInput.value = '';
}

async function deleteList(listId) {
    if (!confirm('Are you sure you want to delete this list?')) {
        return;
    }

    const { error } = await supabase.from('lists').delete().eq('id', listId);
    
    if (error) {
        console.error('Failed to delete list:', error);
    }
}

async function handlePurchase(listId, userId) {
    if (!canUserPurchase(listId, userId)) {
        alert('You must wait until other users complete the cycle!');
        return;
    }
    
    const { error: historyError } = await supabase
        .from('purchase_history')
        .insert({ list_id: listId, user_id: userId });

    if (historyError) {
        console.error('Failed to record purchase:', historyError);
        return;
    }
    
    const { error: updateError } = await supabase
        .from('lists')
        .update({ manual_next_user: null })
        .eq('id', listId);

    if (updateError) {
        console.error('Failed to reset list turn:', updateError);
    }
}

async function handleManualTurn(listId, userId) {
    const { error } = await supabase
        .from('lists')
        .update({ manual_next_user: userId || null })
        .eq('id', listId);

    if (error) {
        console.error('Failed to change manual turn:', error);
    }
}

async function undoLastPurchase() {
    if (state.purchaseHistory.length === 0) {
        alert("No action to undo.");
        return;
    }
    if (!confirm('Are you sure you want to undo the last purchase?')) {
        return;
    }

    const { data, error: findError } = await supabase
        .from('purchase_history')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1);

    if (findError || !data || data.length === 0) {
        console.error('No record found to undo:', findError);
        return;
    }

    const { error: deleteError } = await supabase
        .from('purchase_history')
        .delete()
        .eq('id', data[0].id);

    if (deleteError) {
        console.error('Undo operation failed:', deleteError);
    }
}

async function loadAllDataFromServer() {
    try {
        const [usersRes, listsRes, coefficientsRes, historyRes] = await Promise.all([
            supabase.from('users').select('*'),
            supabase.from('lists').select('*'),
            supabase.from('coefficients').select('*'),
            supabase.from('purchase_history').select('*').order('created_at', { ascending: true })
        ]);

        if (usersRes.error) throw usersRes.error;
        if (listsRes.error) throw listsRes.error;
        if (coefficientsRes.error) throw coefficientsRes.error;
        if (historyRes.error) throw historyRes.error;

        state.users = usersRes.data;
        state.purchaseHistory = historyRes.data;
        
        state.lists = listsRes.data.map(list => {
            return {
                ...list,
                coefficients: coefficientsRes.data.filter(c => c.list_id === list.id)
            };
        });

        renderAll();
        
    } catch (error) {
        console.error("Critical error while loading data:", error);
        alert("Failed to load database. Check your Supabase settings (Step 2-3). Error: " + error.message);
    }
}

function setupRealtimeSubscription() {
    const subscription = supabase.channel('public-schema-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        (payload) => {
          console.log('Change detected!', payload);
          loadAllDataFromServer();
        }
      )
      .subscribe();
      
    console.log("Supabase real-time listener started.");
}

document.addEventListener('DOMContentLoaded', function() {
    if (typeof supabase === 'undefined') {
        alert("Critical Error: Supabase client 'supabase' not found. Please check your index.html file.");
        return;
    }
    
    document.getElementById('user-form').addEventListener('submit', addUser);
    document.getElementById('list-form').addEventListener('submit', addList);
    document.getElementById('undo-button').addEventListener('click', undoLastPurchase);
    
    const toggleBtn = document.getElementById('toggle-users-btn');
    const userManagementSection = document.getElementById('user-management');
    toggleBtn.addEventListener('click', () => {
        userManagementSection.classList.toggle('active');
    });
    
    const toggleListBtn = document.getElementById('toggle-list-btn');
    const listManagementSection = document.getElementById('list-management');
    toggleListBtn.addEventListener('click', () => {
        listManagementSection.classList.toggle('active');
    });

    loadAllDataFromServer();
    setupRealtimeSubscription();
});
