'use client';
import React, { useState, useEffect } from "react";

interface TaskCard {
  id: string;
  type: string;
  activities: string[];
  isSelected: boolean;
}

interface SiteActivityMap {
  [key: string]: string[];
}

const TypeActivityCreation: React.FC = () => {
  const [typeItems, setTypeItems] = useState<string[]>([
    'J-HP-KNGR-ENT-0057', 'J-HP-RGDP-ENT-0016', 'J-HP-MNGP-ENT-0016',
    'J-HP-NGM-ENT-0016', 'J-HP-NZWB-ENT-0035', 'J-HP-NZWB-ENT-0036',
    'J-HP-RGDP-ENT-0018', 'J-HP-MNGP-ENT-0015', 'J-HP-RGDP-ENT-0015'
  ]);

  const [activityItems] = useState<string[]>([
    'Emp 1', 'Emp 2', 'Emp 3', 'Emp 4', 'Emp 5',
    'Emp 6', 'Emp 7', 'Emp 8', 'Emp 9'
  ]);

  const [activityItemsTwo] = useState<string[]>([
    'Vend 1', 'Vend 2', 'Vend 3', 'Vend 4', 'Vend 5',
    'Vend 6', 'Vend 7', 'Vend 8', 'Vend 9'
  ]);

  const [currentActivityList, setCurrentActivityList] = useState<string[]>(activityItems);
  const [selectedCriteria, setSelectedCriteria] = useState<string>('Employee');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [taskCards, setTaskCards] = useState<TaskCard[]>([]);
  const [siteActivityMap, setSiteActivityMap] = useState<SiteActivityMap>({});

  // Dropdown states
  const [typeDropdownOpen, setTypeDropdownOpen] = useState<boolean>(false);
  const [activityDropdownOpen, setActivityDropdownOpen] = useState<boolean>(false);

  // Search inputs
  const [typeSearch, setTypeSearch] = useState<string>('');
  const [activitySearch, setActivitySearch] = useState<string>('');

  // New item inputs
  const [typeNewInput, setTypeNewInput] = useState<string>('');
  const [activityNewInput, setActivityNewInput] = useState<string>('');

  // Show new input wrappers
  const [showTypeNewWrapper, setShowTypeNewWrapper] = useState<boolean>(false);
  const [showActivityNewWrapper, setShowActivityNewWrapper] = useState<boolean>(false);

  // Suggestion states
  const [typeSuggestion, setTypeSuggestion] = useState<string>('');
  const [activitySuggestion, setActivitySuggestion] = useState<string>('');

  useEffect(() => {
    if (selectedCriteria === 'Vendor') {
      setCurrentActivityList(activityItemsTwo);
    } else {
      setCurrentActivityList(activityItems);
    }
  }, [selectedCriteria, activityItems, activityItemsTwo]);

  const handleCriteriaChange = (criteria: string) => {
    setSelectedCriteria(criteria);
  };

  const toggleDropdown = (section: 'type' | 'activity') => {
    if (section === 'type') {
      setTypeDropdownOpen(!typeDropdownOpen);
      setActivityDropdownOpen(false);
    } else {
      setActivityDropdownOpen(!activityDropdownOpen);
      setTypeDropdownOpen(false);
    }

    setShowTypeNewWrapper(false);
    setShowActivityNewWrapper(false);
    setTypeSuggestion('');
    setActivitySuggestion('');
  };

  const filterList = (section: 'type' | 'activity', value: string) => {
    const items = section === 'type' ? typeItems : currentActivityList;

    if (section === 'type') {
      setTypeSearch(value);
    } else {
      setActivitySearch(value);
    }

    const matchesPrefix = items.some(item => item.startsWith(value));

    if (!matchesPrefix && value.trim()) {
      if (section === 'type') {
        setTypeSuggestion(value);
        setShowTypeNewWrapper(false);
      } else {
        setActivitySuggestion(value);
        setShowActivityNewWrapper(false);
      }
    } else {
      if (section === 'type') {
        setTypeSuggestion('');
        setShowTypeNewWrapper(false);
      } else {
        setActivitySuggestion('');
        setShowActivityNewWrapper(false);
      }
    }
  };

  const handleYes = (section: 'type' | 'activity', value: string) => {
    if (section === 'type') {
      setTypeSuggestion('');
      setShowTypeNewWrapper(true);
      setTypeNewInput(value);
    } else {
      setActivitySuggestion('');
      setShowActivityNewWrapper(true);
      setActivityNewInput(value);
    }
  };

  const cancelAddSuggestion = (section: 'type' | 'activity') => {
    if (section === 'type') {
      setTypeSuggestion('');
      setShowTypeNewWrapper(false);
    } else {
      setActivitySuggestion('');
      setShowActivityNewWrapper(false);
    }
  };

  const addItemFromList = (section: 'type' | 'activity', item: string) => {
    if (section === 'type') {
      if (!typeItems.includes(item)) {
        setTypeItems([...typeItems, item]);
      }
      renderTaskCard(item);
      setTypeDropdownOpen(false);
    } else {
      if (!selectedType) {
        alert('⚠ Please select a task card first.');
        return;
      }
      if (!currentActivityList.includes(item)) {
        setCurrentActivityList([...currentActivityList, item]);
      }
      appendActivityToCard(selectedType, item);
      setActivityDropdownOpen(false);
    }
  };

  const addNewItem = (section: 'type' | 'activity') => {
    const value = section === 'type' ? typeNewInput.trim() : activityNewInput.trim();
    if (!value) return;

    if (section === 'type') {
      if (!typeItems.includes(value)) {
        setTypeItems([...typeItems, value]);
      }
      renderTaskCard(value);
      setTypeNewInput('');
      setShowTypeNewWrapper(false);
    } else {
      if (!currentActivityList.includes(value)) {
        setCurrentActivityList([...currentActivityList, value]);
      }
      if (selectedType) {
        appendActivityToCard(selectedType, value);
      } else {
        alert('⚠ Please select a task card first.');
      }
      setActivityNewInput('');
      setShowActivityNewWrapper(false);
    }
  };

  const renderTaskCard = (type: string) => {
    // Remove empty cards
    setTaskCards(prev => prev.filter(card => card.activities.length > 0));

    // Deselect all cards
    setTaskCards(prev => prev.map(card => ({ ...card, isSelected: false })));

    // Create new card
    const newCard: TaskCard = {
      id: `card-${type}`,
      type: type,
      activities: [],
      isSelected: true
    };

    setTaskCards(prev => [...prev, newCard]);
    setSelectedType(type);
  };

  const appendActivityToCard = (type: string, activity: string) => {
    const cleanActivity = activity.replace(/^>>\s*/, '');

    const selectedCard = taskCards.find(card => card.isSelected);
    if (!selectedCard) return;

    // Only one item per card
    if (selectedCard.activities.length >= 1) {
      alert('⚠ Only one Employee or Vendor can be added per card.');
      return;
    }

    // Check if activity already exists for this site
    const existingActivities = siteActivityMap[selectedCard.type] || [];
    if (existingActivities.includes(cleanActivity)) {
      alert(`⚠ Card with site "${selectedCard.type}" already has "${cleanActivity}".`);
      return;
    }

    // Update task cards
    setTaskCards(prev => prev.map(card =>
      card.id === selectedCard.id
        ? { ...card, activities: [...card.activities, cleanActivity] }
        : card
    ));

    // Update site activity mapping
    setSiteActivityMap(prev => ({
      ...prev,
      [selectedCard.type]: [...(prev[selectedCard.type] || []), cleanActivity]
    }));
  };

  const toggleCardSelection = (cardId: string, type: string) => {
    const card = taskCards.find(c => c.id === cardId);
    const isCurrentlySelected = card?.isSelected;

    setTaskCards(prev => prev.map(card => ({
      ...card,
      isSelected: card.id === cardId ? !isCurrentlySelected : false
    })));

    setSelectedType(isCurrentlySelected ? null : type);
  };

  const removeCard = (type: string) => {
    setTaskCards(prev => prev.filter(card => card.type !== type));
    if (selectedType === type) {
      setSelectedType(null);
    }

    // Remove from site activity mapping
    setSiteActivityMap(prev => {
      const newMap = { ...prev };
      delete newMap[type];
      return newMap;
    });
  };

  const getFilteredItems = (section: 'type' | 'activity') => {
    const items = section === 'type' ? typeItems : currentActivityList;
    const searchValue = section === 'type' ? typeSearch : activitySearch;

    if (!searchValue.trim()) return items;
    return items.filter(item => item === searchValue);
  };

  const generateRandomBoxContent = (activityName: string) => {
    const dummyNames = ['Alice', 'Bob', 'Charlie', 'Daisy', 'Eve', 'Frank', 'Grace'];
    const shuffled = dummyNames.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3);
    return `${activityName} related: ${selected.join(', ')}`;
  };

  const moveToTaskCart = () => {
    // This function would handle the arrow button click
    console.log('Move to task cart clicked');
  };

  return (
    <>
      {/* Font Awesome CSS */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />

      <div style={{
        position: 'relative',
        fontFamily: 'Inter, sans-serif'
      }}>
        {/* Header */}
        <div style={{
          width: '1424.92px',
          height: '36px',
          display: 'flex',
          justifyContent: 'space-between'
        }}>
          <div>
            <select style={{
              width: '284px',
              height: '29px',
              marginTop: '5px',
              fontFamily: 'Inter',
              fontWeight: 500,
              fontSize: '24px',
              border: 'none',
              outline: 'none',
              cursor: 'pointer',
              color: '#000000'
            }}>
              <option>Type/Activity Creation</option>
              <option>Attendance</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button style={{
              width: '130px',
              height: '35px',
              border: '1px solid #e5e5e5',
              color: '#5c5c5c',
              fontFamily: 'Inter',
              fontWeight: 500,
              fontSize: '15px',
              borderRadius: '6px',
              background: 'white',
              cursor: 'pointer'
            }}>Add Filter +</button>
            <button style={{
              width: '88px',
              height: '35px',
              background: 'rgba(247, 172, 37, 1)',
              color: 'white',
              fontFamily: 'Inter',
              fontWeight: 500,
              fontSize: '15px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer'
            }}>New</button>
            <button style={{
              width: '36.62px',
              height: '35px',
              borderRadius: '8.23px',
              color: 'rgba(92, 92, 92, 1)',
              border: '1px solid #e5e5e5',
              background: 'white',
              cursor: 'pointer'
            }}>...</button>
          </div>
        </div>

        {/* Container Header */}
        <div style={{
          width: '1424px',
          height: '1014px',
          marginTop: '11px'
        }}>
          {/* Form Header */}
          <div style={{
            display: 'flex',
            marginTop: '27px',
            marginLeft: '26px',
            gap: '9px'
          }}>
            <div style={{
              width: '277px',
              height: '73px',
              fontFamily: 'Inter',
              fontWeight: 400,
              fontSize: '16px',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <label>Client Name</label>
              <select style={{
                width: '100%',
                height: '45px',
                border: '1px solid rgba(227, 227, 227, 1)',
                color: 'rgba(177, 177, 177, 1)',
                outline: 'none'
              }}>
                <option value="XYZ Pvt. Ltd">XYZ Pvt. Ltd.</option>
              </select>
            </div>
            <div style={{
              width: '277px',
              height: '73px',
              fontFamily: 'Inter',
              fontWeight: 400,
              fontSize: '16px',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <label>Project</label>
              <select style={{
                width: '100%',
                height: '45px',
                border: '1px solid rgba(227, 227, 227, 1)',
                color: 'rgba(177, 177, 177, 1)',
                outline: 'none'
              }}>
                <option value="12345PRO">12345PRO</option>
              </select>
            </div>
            <div style={{
              width: '277px',
              height: '73px',
              fontFamily: 'Inter',
              fontWeight: 400,
              fontSize: '16px',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <label>PO Number</label>
              <select style={{
                width: '100%',
                height: '45px',
                border: '1px solid rgba(227, 227, 227, 1)',
                color: 'rgba(177, 177, 177, 1)',
                outline: 'none'
              }}>
                <option value="12345PRO">12345PRO</option>
              </select>
            </div>
            <div style={{
              width: '166px',
              height: '73px',
              fontFamily: 'Inter',
              fontWeight: 400,
              fontSize: '16px',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <label>Circle</label>
              <select style={{
                width: '100%',
                height: '45px',
                border: '1px solid rgba(227, 227, 227, 1)',
                color: 'rgba(177, 177, 177, 1)',
                outline: 'none'
              }}>
                <option value="Punjab">Punjab</option>
              </select>
            </div>
            <div style={{
              width: '360px',
              height: '73px',
              fontFamily: 'Inter',
              fontWeight: 400,
              fontSize: '16px',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <label>Type / Activity</label>
              <select style={{
                width: '100%',
                height: '45px',
                border: '1px solid rgba(227, 227, 227, 1)',
                color: 'rgba(177, 177, 177, 1)',
                outline: 'none'
              }}>
                <option value="Survey">Survey</option>
              </select>
            </div>
          </div>

          {/* Container */}
          <div style={{
            display: 'flex',
            marginLeft: '26px',
            marginTop: '23px',
            flexWrap: 'wrap',
            gap: '9px'
          }}>
            {/* Employee/Vendor Section */}
            <div style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid rgba(231, 231, 231, 1)',
              boxShadow: '0px 4px 8px 3px rgba(159, 159, 159, 0.25)',
              width: '417px',
              height: '856px',
              borderRadius: '8px'
            }}>
              <div style={{
                fontFamily: 'Inter',
                fontWeight: 500,
                fontSize: '18px',
                marginLeft: '20px',
                marginTop: '20px',
                color: '#1d4ed8'
              }}>
                <select
                  value={selectedCriteria}
                  onChange={(e) => handleCriteriaChange(e.target.value)}
                  style={{
                    fontFamily: 'Inter',
                    fontSize: '16px',
                    fontWeight: 500,
                    color: '#1d4ed8',
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    marginLeft: '-4px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Employee">Employee</option>
                  <option value="Vendor">Vendor</option>
                </select>
              </div>
              <div style={{
                height: '1px',
                marginTop: '10px',
                borderBottom: '1px solid rgba(231, 231, 231, 1)'
              }}></div>

              {/* Dropdown */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  onClick={() => toggleDropdown('activity')}
                  style={{
                    width: '381px',
                    height: '45px',
                    marginTop: '11px',
                    marginLeft: '18px',
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    background: 'white',
                    fontSize: '16px',
                    color: 'rgba(177, 177, 177, 1)',
                    border: '1px solid rgba(227, 227, 227, 1)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 12px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="text"
                    placeholder={selectedCriteria === 'Vendor' ? 'Select Vendor' : 'Select Employee'}
                    readOnly
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      flex: 1,
                      fontSize: '14px',
                      cursor: 'pointer',
                      fontFamily: 'Inter',
                      fontWeight: 400,
                      color: 'rgba(177, 177, 177, 1)'
                    }}
                  />
                  <i className="fa fa-chevron-down"></i>
                </div>

                {activityDropdownOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', background: 'transparent', margin: 0 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      width: '381px',
                      height: '45px',
                      padding: '0 10px',
                      marginTop: '7px',
                      marginLeft: '18px',
                      gap: '8px',
                      background: 'transparent',
                      border: '1px solid rgba(227, 227, 227, 1)'
                    }}>
                      <i className="fa fa-search" style={{ color: 'rgba(14, 58, 122, 1)', cursor: 'pointer', width: '12.83px', height: '12.96px' }}></i>
                      <input
                        type="text"
                        placeholder="Search"
                        value={activitySearch}
                        onChange={(e) => filterList('activity', e.target.value)}
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          fontSize: '12px',
                          background: 'transparent'
                        }}
                      />
                      <i
                        className="fa fa-plus"
                        onClick={() => setShowActivityNewWrapper(true)}
                        style={{ color: 'rgba(14, 58, 122, 1)', cursor: 'pointer', width: '12.83px', height: '12.96px' }}
                      ></i>
                    </div>

                    {activitySuggestion && (
                      <div style={{
                        display: 'flex',
                        marginLeft: '18px',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: 'white',
                        paddingLeft: '10px',
                        width: '381px',
                        height: '45px',
                        border: '1px solid rgba(227, 227, 227, 1)',
                        borderRadius: '4px',
                        marginTop: '6px',
                        fontFamily: 'inter'
                      }}>
                        <span style={{
                          fontSize: '14px',
                          color: '#444',
                          flexGrow: 1,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden'
                        }}>Not found. Add item</span>
                        <div style={{ display: 'flex', gap: '3px', marginLeft: '20px' }}>
                          <button
                            onClick={() => handleYes('activity', activitySuggestion)}
                            style={{
                              width: '40px',
                              height: '42px',
                              fontSize: '13px',
                              padding: '2px 6px',
                              backgroundColor: '#3c6cf0',
                              color: 'white',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >Yes</button>
                          <button
                            onClick={() => cancelAddSuggestion('activity')}
                            style={{
                              width: '40px',
                              height: '42px',
                              fontSize: '13px',
                              padding: '2px 6px',
                              backgroundColor: '#3c6cf0',
                              color: 'white',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >No</button>
                        </div>
                      </div>
                    )}

                    {showActivityNewWrapper && (
                      <div style={{
                        width: '391px',
                        height: '45px',
                        marginLeft: '18px',
                        marginTop: '5px',
                        display: 'flex',
                        justifyContent: 'center',
                        padding: '6px 0'
                      }}>
                        <input
                          type="text"
                          placeholder="New Type"
                          value={activityNewInput}
                          onChange={(e) => setActivityNewInput(e.target.value)}
                          style={{
                            marginLeft: '-5px',
                            width: '341px',
                            height: '45px',
                            padding: '8px',
                            fontSize: '12px',
                            border: '1px solid rgba(227, 227, 227, 1)',
                            background: 'white',
                            outline: 'none'
                          }}
                        />
                        <button
                          onClick={() => addNewItem('activity')}
                          style={{
                            width: '40px',
                            height: '45px',
                            backgroundColor: '#3c6cf0',
                            color: 'white',
                            border: 'none',
                            padding: '2px',
                            fontSize: '14px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >Add</button>
                      </div>
                    )}

                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {getFilteredItems('activity').map((item, index) => (
                        <li
                          key={index}
                          style={{
                            width: '381px',
                            height: '35px',
                            marginTop: '7px',
                            marginLeft: '18px',
                            color: 'rgba(0, 0, 0, 1)',
                            padding: '10px 8px',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            fontFamily: 'inter',
                            fontWeight: 300,
                            gap: '8px',
                            cursor: 'pointer',
                            position: 'relative',
                            transition: 'background 0.2s ease-in-out'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f9fafb';
                            const btn = e.currentTarget.querySelector('.list-add-btn') as HTMLElement;
                            if (btn) btn.style.display = 'inline';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            const btn = e.currentTarget.querySelector('.list-add-btn') as HTMLElement;
                            if (btn) btn.style.display = 'none';
                          }}
                          onClick={() => addItemFromList('activity', item)}
                        >
                          <span style={{ marginRight: '0px', fontFamily: 'inter', fontSize: '12px', fontWeight: 300 }}>
                            &gt;&gt;
                          </span>
                          <span style={{ flex: 1, fontWeight: 300, fontSize: '15px', fontFamily: 'Inter' }}>
                            {item}
                          </span>
                          <button
                            className="list-add-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              addItemFromList('activity', item);
                            }}
                            style={{
                              display: 'none',
                              background: 'none',
                              border: 'none',
                              color: 'rgba(14, 58, 122, 1)',
                              cursor: 'pointer',
                              fontSize: '20px',
                              transition: 'color 0.2s'
                            }}
                          >+</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div style={{
                width: '100%',
                position: 'absolute',
                background: 'rgba(243, 243, 243, 1)',
                height: '85px',
                borderRadius: '8px',
                display: 'flex',
                top: '771px'
              }}></div>
            </div>

            {/* Site ID Section */}
            <div style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid rgba(231, 231, 231, 1)',
              boxShadow: '0px 4px 8px 3px rgba(159, 159, 159, 0.25)',
              width: '417px',
              height: '856px',
              borderRadius: '8px'
            }}>
              <h3 style={{
                fontFamily: 'Inter',
                fontWeight: 500,
                fontSize: '18px',
                marginLeft: '20px',
                marginTop: '20px',
                color: '#1d4ed8',
                margin: 0,
              }}>Site ID</h3>
              <div style={{
                height: '1px',
                marginTop: '10px',
                borderBottom: '1px solid rgba(231, 231, 231, 1)'
              }}></div>

              {/* Dropdown */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div
                  onClick={() => toggleDropdown('type')}
                  style={{
                    width: '381px',
                    height: '45px',
                    marginTop: '11px',
                    marginLeft: '18px',
                    fontFamily: 'Inter',
                    fontWeight: 400,
                    background: 'white',
                    fontSize: '16px',
                    color: 'rgba(177, 177, 177, 1)',
                    border: '1px solid rgba(227, 227, 227, 1)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '8px 12px',
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="text"
                    placeholder="Select Sites"
                    readOnly
                    disabled={false}
                    style={{
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      flex: 1,
                      fontSize: '14px',
                      cursor: 'pointer',
                      fontFamily: 'Inter',
                      fontWeight: 400,
                      color: 'rgba(177, 177, 177, 1)'
                    }}
                  />
                  <i className="fa fa-chevron-down"></i>
                </div>

                {typeDropdownOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', background: 'transparent', margin: 0 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      width: '381px',
                      height: '45px',
                      padding: '0 10px',
                      marginTop: '7px',
                      marginLeft: '18px',
                      gap: '8px',
                      background: 'transparent',
                      border: '1px solid rgba(227, 227, 227, 1)'
                    }}>
                      <i className="fa fa-search" style={{ color: 'rgba(14, 58, 122, 1)', cursor: 'pointer', width: '12.83px', height: '12.96px' }}></i>
                      <input
                        type="text"
                        placeholder="Search"
                        value={typeSearch}
                        onChange={(e) => filterList('type', e.target.value)}
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          fontSize: '12px',
                          background: 'transparent'
                        }}
                      />
                      <i
                        className="fa fa-plus"
                        onClick={() => setShowTypeNewWrapper(true)}
                        style={{ color: 'rgba(14, 58, 122, 1)', cursor: 'pointer', width: '12.83px', height: '12.96px' }}
                      ></i>
                    </div>

                    {typeSuggestion && (
                      <div style={{
                        display: 'flex',
                        marginLeft: '18px',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: 'white',
                        paddingLeft: '10px',
                        width: '381px',
                        height: '45px',
                        border: '1px solid rgba(227, 227, 227, 1)',
                        borderRadius: '4px',
                        marginTop: '6px',
                        fontFamily: 'inter'
                      }}>
                        <span style={{
                          fontSize: '14px',
                          color: '#444',
                          flexGrow: 1,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden'
                        }}>Not found. Add item</span>
                        <div style={{ display: 'flex', gap: '3px', marginLeft: '20px' }}>
                          <button
                            onClick={() => handleYes('type', typeSuggestion)}
                            style={{
                              width: '40px',
                              height: '42px',
                              fontSize: '13px',
                              padding: '2px 6px',
                              backgroundColor: '#3c6cf0',
                              color: 'white',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >Yes</button>
                          <button
                            onClick={() => cancelAddSuggestion('type')}
                            style={{
                              width: '40px',
                              height: '42px',
                              fontSize: '13px',
                              padding: '2px 6px',
                              backgroundColor: '#3c6cf0',
                              color: 'white',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >No</button>
                        </div>
                      </div>
                    )}

                    {showTypeNewWrapper && (
                      <div style={{
                        width: '391px',
                        height: '45px',
                        marginLeft: '18px',
                        marginTop: '5px',
                        display: 'flex',
                        justifyContent: 'center',
                        padding: '6px 0'
                      }}>
                        <input
                          type="text"
                          placeholder="New Activity"
                          value={typeNewInput}
                          onChange={(e) => setTypeNewInput(e.target.value)}
                          style={{
                            marginLeft: '-5px',
                            width: '341px',
                            height: '45px',
                            padding: '8px',
                            fontSize: '12px',
                            border: '1px solid rgba(227, 227, 227, 1)',
                            background: 'white',
                            outline: 'none'
                          }}
                        />
                        <button
                          onClick={() => addNewItem('type')}
                          style={{
                            width: '40px',
                            height: '45px',
                            backgroundColor: '#3c6cf0',
                            color: 'white',
                            border: 'none',
                            padding: '2px',
                            fontSize: '14px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >Add</button>
                      </div>
                    )}

                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {getFilteredItems('type').map((item, index) => (
                        <li
                          key={index}
                          style={{
                            width: '381px',
                            height: '35px',
                            marginTop: '7px',
                            marginLeft: '18px',
                            color: 'rgba(0, 0, 0, 1)',
                            padding: '10px 8px',
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            fontFamily: 'inter',
                            fontWeight: 300,
                            gap: '8px',
                            cursor: 'pointer',
                            position: 'relative',
                            transition: 'background 0.2s ease-in-out'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f9fafb';
                            const btn = e.currentTarget.querySelector('.list-add-btn') as HTMLElement;
                            if (btn) btn.style.display = 'inline';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            const btn = e.currentTarget.querySelector('.list-add-btn') as HTMLElement;
                            if (btn) btn.style.display = 'none';
                          }}
                          onClick={() => addItemFromList('type', item)}
                        >
                          <span style={{ marginRight: '0px', fontFamily: 'inter', fontSize: '12px', fontWeight: 300 }}>
                            &gt;&gt;
                          </span>
                          <span style={{ flex: 1, fontWeight: 300, fontSize: '15px', fontFamily: 'Inter' }}>
                            {item}
                          </span>
                          <button
                            className="list-add-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              addItemFromList('type', item);
                            }}
                            style={{
                              display: 'none',
                              background: 'none',
                              border: 'none',
                              color: 'rgba(14, 58, 122, 1)',
                              cursor: 'pointer',
                              fontSize: '20px',
                              transition: 'color 0.2s'
                            }}
                          >+</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div style={{
                width: '100%',
                position: 'absolute',
                background: 'rgba(243, 243, 243, 1)',
                height: '85px',
                borderRadius: '8px',
                display: 'flex',
                top: '771px'
              }}></div>
            </div>

            {/* Arrow Container */}
            <div style={{
              height: '856px',
              width: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div
                onClick={moveToTaskCart}
                style={{
                  height: '60px',
                  width: '100%',
                  borderRadius: '50%',
                  boxShadow: '0px 4px 4px 0px rgba(115, 115, 115, 0.25)',
                  background: 'rgba(244, 249, 255, 1)',
                  color: 'rgba(23, 99, 208, 1)',
                  display: 'flex',
                  fontWeight: 600,
                  fontFamily: 'inter',
                  fontSize: '24px',
                  textAlign: 'center',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginLeft: '4px',
                  marginRight: '4px',
                  cursor: 'pointer'
                }}
              >
                &gt;&gt;
              </div>
            </div>

            {/* Site Task Cart */}
            <div style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid rgba(231, 231, 231, 1)',
              boxShadow: '0px 4px 8px 3px rgba(159, 159, 159, 0.25)',
              width: '468px',
              height: '856px',
              borderRadius: '8px',
              background: 'rgba(244, 249, 255, 1)'
            }}>
              <h3 style={{
                fontFamily: 'Inter',
                fontWeight: 500,
                fontSize: '18px',
                marginLeft: '20px',
                marginTop: '20px',
                color: '#1d4ed8',
                margin: 0,
              }}>Site Task Cart</h3>
              <div style={{
                height: '1px',
                marginTop: '10px',
                borderBottom: '1px solid rgba(231, 231, 231, 1)'
              }}></div>

              {/* Task Cards */}
              <div style={{
                padding: '0',
                overflowY: 'auto',
                maxHeight: '650px',
                marginRight: '20px',
                marginLeft: '20px'
              }}>
                {taskCards.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    fontSize: '14px',
                    color: '#999',
                    padding: '20px',
                    fontFamily: 'inter',
                    fontWeight: 100
                  }}>
                    No task cards created yet
                  </div>
                ) : (
                  taskCards.map((card) => (
                    <div
                      key={card.id}
                      onClick={() => toggleCardSelection(card.id, card.type)}
                      style={{
                        backgroundColor: 'white',
                        border: card.isSelected ? '2px solid #1d4ed8' : '1px solid rgba(227, 227, 227, 1)',
                        boxShadow: card.isSelected ? '0 0 6px rgba(29, 78, 216, 0.4)' : 'none',
                        height: '150px',
                        marginTop: '10px',
                        marginBottom: '14px',
                        borderRadius: '4px',
                        width: '420px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{
                        height: '45px',
                        borderTopLeftRadius: '10px',
                        borderTopRightRadius: '10px',
                        fontFamily: 'inter',
                        fontWeight: 600,
                        fontSize: '12px',
                        color: '#1d4ed8',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: '1px solid rgba(227, 227, 227, 1)',
                        paddingLeft: '10px'
                      }}>
                        {card.type}
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            removeCard(card.type);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'black',
                            fontSize: '12px',
                            cursor: 'pointer',
                            marginBottom: '30px',
                            marginRight: '10px',
                            fontWeight: 'bold',
                            padding: '12px'
                          }}
                        >×</span>
                      </div>

                      {card.activities.length === 0 ? (
                        <div style={{
                          textAlign: 'center',
                          fontSize: '14px',
                          color: '#999',
                          paddingLeft: '10px',
                          fontFamily: 'inter',
                          fontWeight: 100,
                          marginTop: '20px'
                        }}>
                          Please add Employee or Vendor
                        </div>
                      ) : (
                        <div>
                          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {card.activities.map((activity, index) => (
                              <li
                                key={index}
                                style={{

                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  color: 'black',
                                  marginTop: '8px',
                                  marginLeft: '10px',
                                  outline: 'none',
                                  border: 'none',
                                  fontWeight: 500,
                                  position: 'relative',
                                  fontFamily: 'Inter',
                                  fontSize: '12px'
                                }}
                              >
                                {activity}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // Remove activity logic could go here
                                  }}
                                  style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'black',
                                    marginLeft: '8px',
                                    cursor: 'pointer',
                                    fontSize: '10px'
                                  }}
                                >×</button>
                              </li>
                            ))}
                          </ul>
                          <div style={{
                            marginTop: '10px',
                            padding: '8px',
                            border: '1px solid #ccc',
                            backgroundColor: '#f9f9f9',
                            borderRadius: '6px',
                            fontSize: '14px',
                            margin: '10px',
                            fontFamily: 'inter'
                          }}>
                            <strong>{card.activities[0]} related:</strong><br />
                            {generateRandomBoxContent(card.activities[0]).split(': ')[1]}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div style={{
                width: '100%',
                position: 'absolute',
                background: 'rgba(243, 243, 243, 1)',
                height: '85px',
                borderRadius: '8px',
                display: 'flex',
                top: '771px'
              }}>
                <div style={{
                  width: '210px',
                  marginTop: '25px',
                  marginLeft: '228px',
                  gap: '10px',
                  display: 'flex'
                }}>
                  <button style={{
                    width: '100px',
                    fontFamily: 'Inter',
                    fontWeight: 500,
                    fontSize: '15px',
                    height: '36px',
                    padding: '9.99px 6px 9.99px 6px',
                    background: 'rgba(23, 99, 208, 1)',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer'
                  }}>Cancel</button>
                  <button style={{
                    width: '100px',
                    fontFamily: 'Inter',
                    fontWeight: 500,
                    fontSize: '15px',
                    height: '36px',
                    padding: '9.99px 6px 9.99px 6px',
                    background: 'rgba(23, 99, 208, 1)',
                    color: 'white',
                    border: 'none',
                    cursor: 'pointer'
                  }}>Submit</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TypeActivityCreation;
