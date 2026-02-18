service DMSTestService {
    // Unbound action to trigger your custom logic in .js
    function folderCreation(folderName: String)       returns String;
    function getRepositories()                        returns String;
    function getListRootDocuments(repoId: String)                   returns String;
    function listChildren(objectId: String) returns String;

    action   createDocument(folderName: String,
                            fileName: String,
                            mediaType: String,
                            fileContent: LargeBinary) returns String;

// function downloadFile()                         returns String;

// action   uploadAttachment(repositoryId: String,
//                           folderName: String,
//                           fileName: String,
//                           mediaType: String,
//                           content: LargeString) returns String;

// action   createDocument(fileName: String,
//                         fileContent: LargeBinary,
//                         folderName: String) returns String;
}
