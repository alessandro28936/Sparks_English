(() => {
  // JU and CL.JU Third-account assignments are determined by center, not launch date.
  const checks=[],check=(name,ok)=>{checks.push({name,ok:!!ok});if(!ok)throw Error(name);};
  const saved={scope,workView,assignmentsIndex,assignmentsError};
  assignmentsIndex=null;assignmentsError="";
  const make=(adset,account='Third',brand='English',status='active')=>
    A.normalize([{'Campaign name':'Traffic_WA_Diversified_Third',
      'Ad set name':adset,'Ad name':'12/11/26 - I_TEST','Day':'2026-11-15',
      'Ad delivery':status,'Account Group':account,'Brand':brand,
      'Amount spent (IDR)':1000,Results:1,Leads:1,Booking:0,
      'Result type':'Messaging conversations started'}])[0];
  try {
    scope='MY';workView='centers';
    const live=make('ALLS-ENG-CL.JU_T_D_W_TA_12/11/26');
    check('Live Third CL.JU 12 Nov is normalized as CL.JU and owned',live.center==='CL.JU'&&ownedRow(live));
    check('Live Third CL.JU is included in My assignments',workspaceMatches(live));
    check('Third CL.JU historical date also owned',ownedRow(make('ALLS-ENG-CL.JU_T_D_W_TA_3/11/26')));
    check('Third JU 1 Nov historical ad set owned',ownedRow(make('ALLS-ENG-JU_T_D_W_TA_1/11/26')));
    check('Third JU 2 Nov historical ad set owned',ownedRow(make('ALLS-ENG-JU_T_D_W_TA_2/11/26')));
    check('Third JU future launch date owned',workspaceMatches(make('ALLS-ENG-JU_T_D_W_TA_18/11/26')));
    check('Third CL.JU future launch date owned',workspaceMatches(make('ALLS-ENG-CL.JU_T_D_W_TA_18/11/26')));
    check('Third unrelated BGR is excluded',!workspaceMatches(make('ALLS-ENG-BGR_T_D_W_TA_2/11/26')));
    check('Third unrelated BLI is excluded',!workspaceMatches(make('ALLS-ENG-BLI_T_D_W_TA_2/11/26')));
    check('Third SLSA is excluded',!workspaceMatches(make('ALLS-ENG-CL.JU_T_D_W_TA_12/11/26','Third','SLSA')));
    check('Main-account CL.JU remains in My assignments',workspaceMatches(make('CL.JU_T_M_W_1/5/26','Main')));
    check('Secondary-account CL.JU remains in My assignments',workspaceMatches(make('CL.JU_T_M_W_1/5/26','Secondary')));
    const inactive=make('ALLS-ENG-JU_T_D_W_TA_2/11/26','Third','English','inactive');
    check('Historical inactive Third JU is included without falsifying delivery',workspaceMatches(inactive)&&inactive.status==='inactive');
    workView='preheat';
    check('Center workspace scope still excludes preheat-only view',!workspaceMatches(live));
    workView='centers';scope='ALL';
    check('All assignments still includes unrelated Third centers',workspaceMatches(make('ALLS-ENG-BGR_T_D_W_TA_2/11/26')));
    check('All Center excludes unassigned center codes',!workspaceMatches(make('UNASSIGNED_T_D_W','Main')));
    for(const [pic,assignment] of Object.entries(PIC_ASSIGNMENTS)){
      scope=pic;workView='centers';
      for(const center of assignment.centers)check(pic+' center '+center,workspaceMatches(make(center+'_T_D_W','Main')));
      workView='preheat';
      for(const [owner,other] of Object.entries(PIC_ASSIGNMENTS))for(const campaign of other.canvas){
        const r={center:'C.IN',adset:'C.IN_T_D_W',campaign:campaign+'_27/3/26'};
        check(pic+' dated Canvas '+campaign,workspaceMatches(r)===(pic===owner));
        check('Only exact campaign names match',!workspaceMatches({...r,campaign:campaign+'_OTHER'}));
      }
    }
    scope='ALL';
    check('Combined Canvas includes new C.IN campaigns',workspaceMatches({center:'C.IN',adset:'C.IN_T_D_W',campaign:'New campaign'}));
    const old=make('BTR_T_D_W','Main'), fresh=make('BTR_T_D_W_NEW','Main');
    const canvas=make('C.IN_T_D_W_NEW','Main'), other=make('BTR_T_D_W_NEW','Secondary');
    canvas.campaign='Traffic_WA_EXP_CBO_NEW';
    old.raw['Ad Set ID']='111111111111111111';fresh.raw['Ad Set ID']='222222222222222222';
    const id='English|Main|id:111111111111111111';
    const reg=[{'Assignment key':id,'Sheet row':2,PIC:'Ale'}];
    const input=[old,fresh,canvas,other];
    assignmentsIndex=buildAssignmentIndex(reg,input);scope='MY';workView='centers';
    check('Preserves an existing assignment',workspaceMatches(old));
    check('New center and Canvas both wait for manual PIC',!ownerForRow(fresh)&&!ownerForRow(canvas)&&assignmentsIndex.pending===3);
    reg.push({'Assignment key':assignmentNameKey(canvas),'Sheet row':7,PIC:'Farhan'});
    reg[0].PIC='Fahri + Bentang';
    assignmentsIndex=buildAssignmentIndex(reg,input);
    check('Manual owner overrides former center or campaign',ownerForRow(canvas)==='FARHAN'&&ownerForRow(old)==='FAHRI_BENTANG');
    check('Accounts and IDs remain separate',!ownerForRow(other)&&!ownerForRow(fresh));
    reg.push({'Assignment key':id,'Sheet row':12,PIC:'Ale'});
    assignmentsIndex=buildAssignmentIndex(reg,input);
    check('Conflicting keys are flagged for review',!ownerForRow(old)&&assignmentsIndex.byRow.get(old).record.rows.length===2);
  } finally {scope=saved.scope;workView=saved.workView;assignmentsIndex=saved.assignmentsIndex;assignmentsError=saved.assignmentsError;}
  return checks;
})()
