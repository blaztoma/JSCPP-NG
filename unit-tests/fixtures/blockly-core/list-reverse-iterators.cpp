#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main(){vector<int> a={1,2,1};auto p=find(a.rbegin(),a.rend(),1);cout<<(a.rend()-p-1);return 0;}
