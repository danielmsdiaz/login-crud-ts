type ContractType = {
    id?: number,
    loggedUserId?: number,
    personalId?: number,
    status?: 'pending' | 'accepted' | 'rejected' | 'cancelled' | 'finished',
    action?: 'accept' | 'reject' | 'cancel' | 'finish'
}

export default ContractType;
